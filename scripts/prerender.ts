import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { BLOG_POSTS as MOCK_BLOG, SERVICES as MOCK_SERVICES, TEAM as MOCK_TEAM } from "../src/constants/mockData";
import { PRIORITY_SERVICES_DETAILED_CONTENT } from "../src/constants/serviceDetailedContent";

dotenv.config();

// Helper functions for dynamic sitemap and HTML generation
function generateSlug(text: string): string {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .replace(/[\s_]+/g, "-") // Replace spaces and underscores with -
    .replace(/[çışğöüıÇİŞĞÖÜİ]/g, (char) => {
      const trMap: Record<string, string> = {
        ç: "c", ı: "i", ş: "s", ğ: "g", ö: "o", ü: "u",
        Ç: "C", İ: "I", Ş: "S", Ğ: "G", Ö: "O", Ü: "U",
      };
      return trMap[char] || char;
    })
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars except -
    .replace(/\-\-+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start
    .replace(/-+$/, ""); // Trim - from end
}

function getPostSlug(post: any): string {
  if (!post) return "";
  if (typeof post.slug === "string" && post.slug.trim()) return post.slug.trim();
  
  let titleText = "";
  if (post.title) {
    if (typeof post.title === "string") {
      titleText = post.title;
    } else if (typeof post.title === "object") {
      titleText = post.title.tr || post.title.en || post.title.ar || post.title.es || post.title.zh || "";
      if (!titleText) {
        const values = Object.values(post.title).filter(v => typeof v === "string" && v);
        if (values.length > 0) {
          titleText = values[0] as string;
        }
      }
    }
  }
  
  const generated = generateSlug(titleText);
  if (generated) return generated;
  return typeof post.id === "string" ? post.id : "";
}

function getServerTranslation(content: any, locale: string, postLanguage?: string): string {
  if (!content) return "";
  if (typeof content === "string") {
    return content.replace(
      "Bu çalışma modeli sayesinde hem Türkiye'deki hazırlık aşaması hem de Portekiz'deki konsolosluk, AIMA, şirket kuruluşu, vergi numarası, banka hesabı ve oturum kartı süreçleri bütünlüklü şekilde planlanabilir.",
      "Bu çalışma modeli sayesinde hem Türkiye'deki hazırlık ve Portekiz konsolosluğu başvuru aşaması hem de Portekiz'deki AIMA, şirket kuruluşu, vergi numarası, banka hesabı ve oturum kartı süreçleri bütünlüklü şekilde planlanabilir."
    );
  }
  
  let normalizedPostLang: string | undefined = undefined;
  if (postLanguage) {
    const pl = postLanguage.trim().toLowerCase();
    if (pl === "en" || pl === "english") normalizedPostLang = "en";
    else if (pl === "tr" || pl === "turkish") normalizedPostLang = "tr";
    else normalizedPostLang = postLanguage;
  }

  const targetLocale = normalizedPostLang || locale;
  const val = content[targetLocale] || content[locale] || content["en"] || content["tr"] || Object.values(content)[0] || "";
  
  if (typeof val === "string") {
    return val.replace(
      "Bu çalışma modeli sayesinde hem Türkiye'deki hazırlık aşaması hem de Portekiz'deki konsolosluk, AIMA, şirket kuruluşu, vergi numarası, banka hesabı ve oturum kartı süreçleri bütünlüklü şekilde planlanabilir.",
      "Bu çalışma modeli sayesinde hem Türkiye'deki hazırlık ve Portekiz konsolosluğu başvuru aşaması hem de Portekiz'deki AIMA, şirket kuruluşu, vergi numarası, banka hesabı ve oturum kartı süreçleri bütünlüklü şekilde planlanabilir."
    );
  }
  
  return val;
}

function formatSitemapDate(dateVal: any): string {
  if (!dateVal) return "2026-06-16";
  try {
    if (dateVal && typeof dateVal === "object" && "seconds" in dateVal) {
      return new Date(dateVal.seconds * 1000).toISOString().split("T")[0];
    }
    if (typeof dateVal === "string" || typeof dateVal === "number") {
      const d = new Date(dateVal);
      if (!isNaN(d.getTime())) {
        return d.toISOString().split("T")[0];
      }
    }
    return "2026-06-16";
  } catch {
    return "2026-06-16";
  }
}

function isPostPublishedPrerender(post: any): boolean {
  if (!post) return false;
  if (post.status === "draft" || post.status === "archived" || post.status === "private") return false;
  if (post.status === "scheduled") {
    if (!post.publishAt) return false;
    const pubTime = new Date(post.publishAt).getTime();
    if (isNaN(pubTime)) return false;
    return pubTime <= Date.now();
  }
  return true;
}

function getSocialThumbnailUrl(imageUrl?: string): string {
  const defaultOgImage = "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png";
  if (!imageUrl || typeof imageUrl !== "string") {
    return defaultOgImage;
  }

  if (imageUrl.includes("resen-legal-og-square-cream-600x600_udjzoh.png")) {
    return imageUrl;
  }

  if (imageUrl.includes("res.cloudinary.com") && imageUrl.includes("/upload/")) {
    if (imageUrl.includes("/upload/c_fill,w_256,h_256")) {
      return imageUrl;
    }
    return imageUrl.replace("/upload/", "/upload/c_fill,w_256,h_256,g_auto,q_auto,f_jpg/");
  }

  try {
    const parsed = new URL(imageUrl);
    if (parsed.hostname === "images.unsplash.com") {
      parsed.searchParams.delete("auto");
      parsed.searchParams.set("w", "256");
      parsed.searchParams.set("h", "256");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("fm", "jpg");
      parsed.searchParams.set("q", "80");
      return parsed.toString();
    }
  } catch {
    // Keep original URL if parsing fails
  }

  return imageUrl;
}

function formatBlogMetaTitle(
  rawTitle: string | undefined,
  disableSuffix: boolean,
  fallbackSiteName = "Resen Legal & Consultancy"
): string {
  const trimmed = (rawTitle || "").trim();
  if (!trimmed) return fallbackSiteName;
  if (disableSuffix || /resen\s+legal/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 51) {
    return `${trimmed} | Resen Legal`;
  }
  return trimmed;
}

function clampMetaDescription(desc: string, maxLen = 158): string {
  const normalized = (desc || "").replace(/\s+/g, " ").trim();
  if (!normalized || normalized.length <= maxLen) {
    return normalized;
  }

  const windowText = normalized.slice(0, maxLen);
  let bestSentenceEnd = -1;
  for (let i = windowText.length - 1; i >= 114; i--) {
    const ch = windowText[i];
    if (ch === "." || ch === "!" || ch === "?") {
      const nextChar = normalized[i + 1];
      if (!nextChar || /\s/.test(nextChar)) {
        bestSentenceEnd = i + 1;
        break;
      }
    }
  }
  if (bestSentenceEnd >= 115) {
    return normalized.slice(0, bestSentenceEnd).trim();
  }

  const slice = normalized.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = (lastSpace > 0 ? slice.slice(0, lastSpace) : slice)
    .replace(/[\s,;:–—-]+$/g, "")
    .trim();
  return `${trimmed}…`;
}

// Timeout wrap for firestore calls to ensure build never hangs
const withTimeout = <T>(promise: Promise<T>, ms: number = 15000): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Firestore connection timed out"));
    }, ms);
    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
};

function sanitizeForJson(value: any): any {
  if (value === null || value === undefined) return value;
  if (typeof value === "object") {
    if (typeof value.toDate === "function") {
      try {
        return value.toDate().toISOString();
      } catch {
        return null;
      }
    }
    if ("seconds" in value && "nanoseconds" in value && typeof value.seconds === "number") {
      return new Date(value.seconds * 1000).toISOString();
    }
    if (Array.isArray(value)) {
      return value.map(sanitizeForJson);
    }
    const cleanObj: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        cleanObj[k] = sanitizeForJson(v);
      }
    }
    return cleanObj;
  }
  return value;
}

function readPublicJsonFallback(fileName: string): any[] | null {
  try {
    const filePath = path.join(process.cwd(), "public", fileName);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err: any) {
    console.warn(`Could not read public/${fileName} fallback:`, err?.message || err);
  }
  return null;
}

async function main() {
  let firestorePosts: any[] = [];
  let firestoreServices: any[] = [];
  let firestoreTeam: any[] = [];
  let fetchedBlogsFromFirestore = false;
  let fetchedServicesFromFirestore = false;
  let fetchedTeamFromFirestore = false;
  
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      const app = initializeApp(config);
      const db = getFirestore(app, config.firestoreDatabaseId);
      
      console.log("Fetching blog posts from Firestore...");
      let quotaExhausted = false;
      try {
        const blogCol = collection(db, "blog");
        const blogSnapshot = await withTimeout(getDocs(blogCol));
        blogSnapshot.forEach((doc) => {
          firestorePosts.push({ id: doc.id, ...doc.data() });
        });
        fetchedBlogsFromFirestore = firestorePosts.length > 0;
        console.log(`Fetched ${firestorePosts.length} blog posts from Firestore.`);
      } catch (blogErr: any) {
        const msg = String(blogErr?.message || blogErr || "");
        quotaExhausted = blogErr?.code === "resource-exhausted" || /quota/i.test(msg);
        console.log(
          quotaExhausted
            ? "Firestore daily read quota reached during build; using public/ JSON fallbacks and bundled defaults."
            : `Skipping Firestore blog fetch (${msg}); using public/blogs.json fallback.`
        );
      }
      
      if (!quotaExhausted) {
        console.log("Fetching services from Firestore...");
        try {
          const servicesCol = collection(db, "services");
          const servicesSnapshot = await withTimeout(getDocs(servicesCol), 3000);
          servicesSnapshot.forEach((doc) => {
            firestoreServices.push({ id: doc.id, ...doc.data() });
          });
          fetchedServicesFromFirestore = firestoreServices.length > 0;
          console.log(`Fetched ${firestoreServices.length} services from Firestore.`);
        } catch (serviceErr: any) {
          const msg = String(serviceErr?.message || serviceErr || "");
          quotaExhausted = serviceErr?.code === "resource-exhausted" || /quota/i.test(msg);
          console.log(`Skipping Firestore services fetch (${msg}); using public/services.json fallback.`);
        }
      }

      if (!quotaExhausted) {
        console.log("Fetching team from Firestore...");
        try {
          const teamCol = collection(db, "team");
          const teamSnapshot = await withTimeout(getDocs(teamCol), 3000);
          teamSnapshot.forEach((doc) => {
            firestoreTeam.push({ id: doc.id, ...doc.data() });
          });
          fetchedTeamFromFirestore = firestoreTeam.length > 0;
          console.log(`Fetched ${firestoreTeam.length} team members from Firestore.`);
        } catch (teamErr: any) {
          const msg = String(teamErr?.message || teamErr || "");
          console.log(`Skipping Firestore team fetch (${msg}); using public/team.json fallback.`);
        }
      }
    } else {
      console.log("firebase-applet-config.json not found, checking public/ JSON fallbacks and mock data.");
    }
  } catch (err: any) {
    console.log("Firebase initialization skipped during build, checking public/ JSON fallbacks:", err?.message || err);
  }

  // If Firestore blog fetch failed or returned empty, preserve existing public/blogs.json fallback
  if (!fetchedBlogsFromFirestore) {
    const fallbackBlogs = readPublicJsonFallback("blogs.json");
    if (fallbackBlogs) {
      firestorePosts = fallbackBlogs;
      console.log(`Loaded ${firestorePosts.length} blog posts from public/blogs.json fallback.`);
    }
  }

  if (!fetchedServicesFromFirestore) {
    const fallbackServices = readPublicJsonFallback("services.json");
    if (fallbackServices) {
      firestoreServices = fallbackServices;
      console.log(`Loaded ${firestoreServices.length} services from public/services.json fallback.`);
    }
  }

  if (!fetchedTeamFromFirestore) {
    const fallbackTeam = readPublicJsonFallback("team.json");
    if (fallbackTeam) {
      firestoreTeam = fallbackTeam;
      console.log(`Loaded ${firestoreTeam.length} team members from public/team.json fallback.`);
    }
  }

  // Merge blogs
  const mergedPosts = [...firestorePosts];
  MOCK_BLOG.forEach((mockPost) => {
    if (!mergedPosts.find((p) => p.id === mockPost.id)) {
      mergedPosts.push(mockPost);
    }
  });
  
  // Merge services
  const mergedServices = [...firestoreServices];
  MOCK_SERVICES.forEach((mockService) => {
    if (!mergedServices.find((s) => s.id === mockService.id)) {
      mergedServices.push(mockService);
    }
  });

  // Merge team
  const mergedTeam = [...firestoreTeam];
  MOCK_TEAM.forEach((mockMember) => {
    const idx = mergedTeam.findIndex(
      (m) => m.id === mockMember.id || (m.name && m.name.toLowerCase() === mockMember.name.toLowerCase())
    );
    if (idx === -1) {
      mergedTeam.push(mockMember);
    } else if (mockMember.id === "1" || mockMember.name.toLowerCase().includes("fetanet")) {
      mergedTeam[idx] = {
        ...mergedTeam[idx],
        bio: mockMember.bio,
        role: mockMember.role || mergedTeam[idx].role,
      };
    }
  });

  const getPrerenderCategory = (cat: string | undefined, lang: string): string => {
    if (!cat) return lang === "tr" ? "Hukuki Analizler" : "Legal Insights";
    const trimmed = cat.trim().toLowerCase();
    if (trimmed === "private international law" || trimmed === "milletlerası özel hukuk" || trimmed === "milletlerarası özel hukuk" || trimmed === "uluslararası özel hukuk") {
      return lang === "tr" ? "Milletlerarası Özel Hukuk" : "Private International Law";
    }
    if (trimmed === "immigration") {
      return lang === "tr" ? "Göç Hukuku" : "Immigration Law";
    }
    if (trimmed === "corporate") {
      return lang === "tr" ? "Şirketler ve Ticaret Hukuku" : "Commercial & Corporate Law";
    }
    const service = mergedServices.find((srv: any) => {
      if (!srv.title) return false;
      return Object.values(srv.title).some(
        (val) => typeof val === "string" && val.trim().toLowerCase() === trimmed
      );
    });
    if (service && service.title) {
      return service.title[lang] || service.title["en"] || Object.values(service.title)[0] || cat;
    }
    return cat;
  };

  const formatDateNumeric = (dateStr?: string): string => {
    if (!dateStr) return '';
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const [, year, month, day] = match;
      return `${day}.${month}.${year}`;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const distPath = path.join(process.cwd(), "dist");
  const templatePath = path.join(distPath, "index.html");

  if (!fs.existsSync(templatePath)) {
    console.error("Vite build template index.html not found! Run 'vite build' first.");
    process.exit(1);
  }

  const htmlTemplate = fs.readFileSync(templatePath, "utf-8");

  // Reusable semantic Header Navigation and Footer for prerendered pages
  const navHtml = `
    <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md py-4 border-b border-gray-100 shadow-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        <a href="/" class="flex items-center gap-3 group shrink-0 no-underline">
          <img src="https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png" alt="Resen Legal Logo" class="w-8 h-8 md:w-9 md:h-9 object-contain" />
          <span class="text-xl font-serif font-bold tracking-tight text-brand-navy">
            RESEN <span class="font-normal text-brand-gold">LEGAL</span>
          </span>
        </a>
        <nav class="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest font-medium text-brand-navy/80">
          <a href="/services/" class="hover:text-brand-gold transition-colors">Services</a>
          <a href="/about/" class="hover:text-brand-gold transition-colors">About</a>
          <a href="/team/" class="hover:text-brand-gold transition-colors">Team</a>
          <a href="/blog/" class="hover:text-brand-gold transition-colors">Blog</a>
          <a href="/contact/" class="hover:text-brand-gold transition-colors">Contact</a>
        </nav>
      </div>
    </header>
  `;

  const footerHtml = `
    <footer class="bg-brand-navy text-white pt-20 pb-12 border-t border-brand-gold/20">
      <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        <div class="space-y-4">
          <h4 class="font-serif text-2xl text-white">Resen Legal & Consultancy</h4>
          <p class="text-sm text-brand-offwhite/60 font-light leading-relaxed">
            Based in Türkiye, advising and representing UK and overseas clients on Turkish law across citizenship, immigration, corporate structuring, real estate, and cross-border commercial transactions.
          </p>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">Practice Areas</h5>
          <ul class="space-y-2 text-sm text-brand-offwhite/70">
            ${mergedServices.slice(0, 6).map((s: any) => `
              <li><a href="/service/${(s.id || '').toString().trim().toLowerCase()}/" class="hover:text-brand-gold transition-colors">${getServerTranslation(s.title, 'en')}</a></li>
            `).join('')}
          </ul>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">Quick Links</h5>
          <ul class="space-y-2 text-sm text-brand-offwhite/70">
            <li><a href="/" class="hover:text-brand-gold transition-colors">Home</a></li>
            <li><a href="/services/" class="hover:text-brand-gold transition-colors">All Services</a></li>
            <li><a href="/about/" class="hover:text-brand-gold transition-colors">About Us</a></li>
            <li><a href="/team/" class="hover:text-brand-gold transition-colors">Our Team</a></li>
            <li><a href="/blog/" class="hover:text-brand-gold transition-colors">Legal Insights</a></li>
            <li><a href="/glossary/" class="hover:text-brand-gold transition-colors">Legal Glossary</a></li>
            <li><a href="/contact/" class="hover:text-brand-gold transition-colors">Contact</a></li>
          </ul>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">Contact & Location</h5>
          <p class="text-sm text-brand-offwhite/70 mb-1">Türkiye</p>
          <p class="text-xs text-brand-offwhite/50 mb-2">Accessible from the UK & abroad</p>
          <p class="text-sm text-brand-offwhite/70"><a href="mailto:info@resenlegal.com" class="hover:text-brand-gold">info@resenlegal.com</a></p>
        </div>
      </div>
      <div class="max-w-7xl mx-auto px-6 lg:px-12 pt-8 border-t border-white/10 text-xs text-brand-offwhite/40 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>© ${new Date().getFullYear()} Resen Legal & Consultancy. All rights reserved.</div>
        <div class="flex gap-6">
          <a href="/services/" class="hover:text-brand-gold">Services</a>
          <a href="/blog/" class="hover:text-brand-gold">Insights</a>
          <a href="/glossary/" class="hover:text-brand-gold">Glossary</a>
          <a href="/about/" class="hover:text-brand-gold">About</a>
        </div>
      </div>
    </footer>
  `;

  const OFFICIAL_R_OG_IMAGE = "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png";

  const buildCanonicalAndHreflang = (canonicalUrl: string, enUrl: string, trUrl: string): string => [
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="tr" href="${trUrl}" />`,
    `<link rel="alternate" hreflang="x-default" href="${enUrl}" />`,
  ].join("\n    ");

  const injectCanonicalBlock = (htmlStr: string, canonicalBlock: string): string => {
    if (htmlStr.includes('<link rel="canonical" href="https://resenlegal.com/" />')) {
      return htmlStr.replace('<link rel="canonical" href="https://resenlegal.com/" />', canonicalBlock);
    }
    return htmlStr.replace('</head>', `${canonicalBlock}\n</head>`);
  };

  const navHtmlTr = `
    <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md py-4 border-b border-gray-100 shadow-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        <a href="/tr/" class="flex items-center gap-3 group shrink-0 no-underline">
          <img src="https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png" alt="Resen Hukuk Logosu" class="w-8 h-8 md:w-9 md:h-9 object-contain" />
          <span class="text-xl font-serif font-bold tracking-tight text-brand-navy">
            RESEN <span class="font-normal text-brand-gold">LEGAL</span>
          </span>
        </a>
        <nav class="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest font-medium text-brand-navy/80">
          <a href="/tr/services/" class="hover:text-brand-gold transition-colors">Hizmetlerimiz</a>
          <a href="/tr/about/" class="hover:text-brand-gold transition-colors">Hakkımızda</a>
          <a href="/tr/team/" class="hover:text-brand-gold transition-colors">Ekibimiz</a>
          <a href="/tr/blog/" class="hover:text-brand-gold transition-colors">Blog</a>
          <a href="/tr/contact/" class="hover:text-brand-gold transition-colors">İletişim</a>
        </nav>
      </div>
    </header>
  `;

  const footerHtmlTr = `
    <footer class="bg-brand-navy text-white pt-20 pb-12 border-t border-brand-gold/20">
      <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        <div class="space-y-4">
          <h4 class="font-serif text-2xl text-white">Resen Hukuk & Danışmanlık</h4>
          <p class="text-sm text-brand-offwhite/60 font-light leading-relaxed">
            Türkiye merkezli olarak yurt içi ve yurt dışındaki müvekkillere vatandaşlık ve yabancılar hukuku, şirketler hukuku, gayrimenkul, miras ve aile hukuku alanlarında Türk hukuku danışmanlığı ve temsili sunuyoruz.
          </p>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">Çalışma Alanları</h5>
          <ul class="space-y-2 text-sm text-brand-offwhite/70">
            ${mergedServices.slice(0, 6).map((s: any) => `
              <li><a href="/tr/service/${(s.id || '').toString().trim().toLowerCase()}/" class="hover:text-brand-gold transition-colors">${getServerTranslation(s.title, 'tr')}</a></li>
            `).join('')}
          </ul>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">Hızlı Bağlantılar</h5>
          <ul class="space-y-2 text-sm text-brand-offwhite/70">
            <li><a href="/tr/" class="hover:text-brand-gold transition-colors">Ana Sayfa</a></li>
            <li><a href="/tr/services/" class="hover:text-brand-gold transition-colors">Tüm Hizmetler</a></li>
            <li><a href="/tr/about/" class="hover:text-brand-gold transition-colors">Hakkımızda</a></li>
            <li><a href="/tr/team/" class="hover:text-brand-gold transition-colors">Ekibimiz</a></li>
            <li><a href="/tr/blog/" class="hover:text-brand-gold transition-colors">Hukuk Blogu</a></li>
            <li><a href="/tr/glossary/" class="hover:text-brand-gold transition-colors">Hukuk Sözlüğü</a></li>
            <li><a href="/tr/contact/" class="hover:text-brand-gold transition-colors">İletişim</a></li>
          </ul>
        </div>
        <div>
          <h5 class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-4">İletişim</h5>
          <p class="text-sm text-brand-offwhite/70 mb-1">Türkiye</p>
          <p class="text-xs text-brand-offwhite/50 mb-2">İngiltere ve yurt dışından erişilebilir</p>
          <p class="text-sm text-brand-offwhite/70"><a href="mailto:info@resenlegal.com" class="hover:text-brand-gold">info@resenlegal.com</a></p>
        </div>
      </div>
      <div class="max-w-7xl mx-auto px-6 lg:px-12 pt-8 border-t border-white/10 text-xs text-brand-offwhite/40 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>© ${new Date().getFullYear()} Resen Hukuk & Danışmanlık. Tüm hakları saklıdır.</div>
        <div class="flex gap-6">
          <a href="/tr/services/" class="hover:text-brand-gold">Hizmetlerimiz</a>
          <a href="/tr/blog/" class="hover:text-brand-gold">Blog</a>
          <a href="/tr/glossary/" class="hover:text-brand-gold">Hukuk Sözlüğü</a>
          <a href="/tr/about/" class="hover:text-brand-gold">Hakkımızda</a>
        </div>
      </div>
    </footer>
  `;

  // Prerender Blog posts
  console.log("Prerendering blog detail pages...");
  const publishedPosts = mergedPosts
    .filter((post) => isPostPublishedPrerender(post))
    .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

  // Write static CDN cache files (dist/blogs.json, dist/services.json, dist/team.json)
  // so public visitors load from Cloudflare CDN with zero Firestore reads.
  const serializedPublishedPosts = publishedPosts.map((post) => {
    const cleanPost = sanitizeForJson(post);
    const computedSlug = getPostSlug(cleanPost);
    return {
      ...cleanPost,
      slug: cleanPost.slug || computedSlug,
    };
  });

  if (serializedPublishedPosts.length === 0) {
    console.error(
      "FATAL BUILD GUARD: Firestore returned 0 published blog posts and no non-empty public/blogs.json fallback exists. Aborting build to avoid writing an empty dist/blogs.json ([])."
    );
    process.exit(1);
  }

  const blogsJsonStr = JSON.stringify(serializedPublishedPosts);
  fs.writeFileSync(path.join(distPath, "blogs.json"), blogsJsonStr, "utf-8");
  if (fetchedBlogsFromFirestore && serializedPublishedPosts.length > 0) {
    try {
      fs.writeFileSync(path.join(process.cwd(), "public", "blogs.json"), blogsJsonStr, "utf-8");
    } catch {
      // Non-critical if public directory is read-only
    }
  }
  console.log(`Static cache dist/blogs.json generated (${serializedPublishedPosts.length} published posts).`);

  const serializedServices = sanitizeForJson(mergedServices);
  const servicesJsonStr = JSON.stringify(serializedServices);
  fs.writeFileSync(path.join(distPath, "services.json"), servicesJsonStr, "utf-8");
  if (fetchedServicesFromFirestore || !fs.existsSync(path.join(process.cwd(), "public", "services.json"))) {
    try {
      fs.writeFileSync(path.join(process.cwd(), "public", "services.json"), servicesJsonStr, "utf-8");
    } catch {
      // Non-critical if public directory is read-only
    }
  }

  const serializedTeam = sanitizeForJson(mergedTeam);
  const teamJsonStr = JSON.stringify(serializedTeam);
  fs.writeFileSync(path.join(distPath, "team.json"), teamJsonStr, "utf-8");
  if (fetchedTeamFromFirestore || !fs.existsSync(path.join(process.cwd(), "public", "team.json"))) {
    try {
      fs.writeFileSync(path.join(process.cwd(), "public", "team.json"), teamJsonStr, "utf-8");
    } catch {
      // Non-critical if public directory is read-only
    }
  }
  
  const successfullyGeneratedBlogPosts: any[] = [];
  const generatedBlogDetailSlugs = new Set<string>();

  for (const post of publishedPosts) {
    const slug = getPostSlug(post);
    if (!slug || slug === "[slug]") continue;
    
    let html = htmlTemplate;
    const postLang = (post.language || "tr").toLowerCase().startsWith("en") ? "en" : "tr";
    const postTitle = getServerTranslation(post.title, postLang, post.language);
    const postExcerpt = getServerTranslation(post.excerpt, postLang, post.language);
    const rawPostContent = getServerTranslation(post.content, postLang, post.language);
    const postContent = (rawPostContent || "")
      .replace(/&nbsp;/g, " ")
      .replace(/style="[^"]*background[^"]*"/gi, "")
      .replace(/style="[^"]*font-family[^"]*"/gi, "");

    const getPrerenderCategory = (cat: string | undefined, lang: string): string => {
      if (!cat) return lang === "tr" ? "Hukuki Analizler" : "Legal Insights";
      const trimmed = cat.trim().toLowerCase();
      if (trimmed === "private international law" || trimmed === "milletlerası özel hukuk" || trimmed === "milletlerarası özel hukuk" || trimmed === "uluslararası özel hukuk") {
        return lang === "tr" ? "Milletlerarası Özel Hukuk" : "Private International Law";
      }
      if (trimmed === "immigration") {
        return lang === "tr" ? "Göç Hukuku" : "Immigration Law";
      }
      if (trimmed === "corporate") {
        return lang === "tr" ? "Şirketler ve Ticaret Hukuku" : "Commercial & Corporate Law";
      }
      const service = mergedServices.find((srv: any) => {
        if (!srv.title) return false;
        return Object.values(srv.title).some(
          (val) => typeof val === "string" && val.trim().toLowerCase() === trimmed
        );
      });
      if (service && service.title) {
        return service.title[lang] || service.title["en"] || Object.values(service.title)[0] || cat;
      }
      return cat;
    };

    const postCategory = getPrerenderCategory(post.category, postLang);
    const postDate = post.date || "2026-06-16";
    const postKeywords = post.seoKeywords ? `${postTitle}, ${postCategory}, ${post.seoKeywords}` : `${postTitle}, ${postCategory}, legal insights, blog`;
    const postImage = post.image || "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png";
    const postCanonical = `https://resenlegal.com/blog/${slug}/`;
    
    const rawMetaDesc =
      (typeof post.metaDescription === "string" && post.metaDescription.trim()) ||
      (typeof post.metaDescription === "object" && post.metaDescription
        ? getServerTranslation(post.metaDescription, postLang, post.language).trim()
        : "") ||
      (typeof post.seoMeta === "string" && post.seoMeta.trim()) ||
      (typeof post.seoMeta === "object" && post.seoMeta
        ? getServerTranslation(post.seoMeta, postLang, post.language).trim()
        : "") ||
      postExcerpt;
    const clampedPostDescription = clampMetaDescription(rawMetaDesc, 158);

    // Create Article Schema
    const articleStructuredData = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": postTitle,
      "description": clampedPostDescription,
      "image": [postImage],
      "datePublished": postDate,
      "dateModified": postDate,
      "author": {
        "@type": "Person",
        "name": "Resen Legal Team"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Resen Legal & Consultancy",
        "logo": {
          "@type": "ImageObject",
          "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": postCanonical
      }
    };
    
    const siteName = "Resen Legal & Consultancy";
    const explicitMetaTitle = typeof post.metaTitle === "string" ? post.metaTitle.trim() : "";
    const fullTitle = formatBlogMetaTitle(explicitMetaTitle || postTitle, Boolean(explicitMetaTitle), siteName);
    
    // Replace page-level lang on <html> structure
    html = html.replace('<html lang="en">', `<html lang="${postLang}">`);
    
    // Replace Head elements with dynamic properties
    html = html.replace(/<title data-static="true">.*?<\/title>/, `<title>${fullTitle}</title>`);
    html = html.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${clampedPostDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${postKeywords.replace(/"/g, '&quot;')}" />`);
    
    html = html.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="article" />`);
    const postLocale = postLang === "tr" ? "tr_TR" : "en_US";
    html = html.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="${postLocale}" />`);
    html = html.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${clampedPostDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${postCanonical}" />`);
    const postSocialThumbnail = getSocialThumbnailUrl(postImage);
    const postImageType = postSocialThumbnail.includes(".png") ? "image/png" : "image/jpeg";
    html = html.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${postSocialThumbnail}" />`);
    html = html.replace(/<meta data-static="true" property="og:image:type" content="[^"]*"\s*\/?>/, `<meta property="og:image:type" content="${postImageType}" />`);
    
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:card" content="[^"]*"\s*\/?>/, `<meta name="twitter:card" content="summary" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${clampedPostDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${postCanonical}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${postSocialThumbnail}" />`);
    
    const linkedPostSlug = typeof post.linkedPostSlug === "string" ? post.linkedPostSlug.trim() : "";
    const linkedPostLang =
      post.linkedPostLang === "tr" || post.linkedPostLang === "en"
        ? post.linkedPostLang
        : postLang === "tr"
        ? "en"
        : "tr";

    let canonicalWithAlternates = `<link rel="canonical" href="${postCanonical}" />`;
    if (linkedPostSlug) {
      const trSlug = postLang === "tr" ? slug : linkedPostLang === "tr" ? linkedPostSlug : slug;
      const enSlug = postLang === "en" ? slug : linkedPostLang === "en" ? linkedPostSlug : linkedPostSlug;
      canonicalWithAlternates = [
        `<link rel="canonical" href="${postCanonical}" />`,
        `<link rel="alternate" hreflang="tr" href="https://resenlegal.com/blog/${trSlug}/" />`,
        `<link rel="alternate" hreflang="en" href="https://resenlegal.com/blog/${enSlug}/" />`,
        `<link rel="alternate" hreflang="x-default" href="https://resenlegal.com/blog/${enSlug}/" />`,
      ].join("\n    ");
    }

    // Replace the default canonical tag
    if (html.includes('<link rel="canonical" href="https://resenlegal.com/" />')) {
      html = html.replace('<link rel="canonical" href="https://resenlegal.com/" />', canonicalWithAlternates);
    } else {
      html = html.replace('</head>', `${canonicalWithAlternates}\n</head>`);
    }
    // Inject custom structured data script
    html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(articleStructuredData)}</script>\n</head>`);
    
    // Select related posts (same language-aware rules as client-side BlogPostDetail.tsx)
    const getPostLanguage = (p: any) => (p.language || "tr").toLowerCase().startsWith("en") ? "en" : "tr";
    const otherPosts = publishedPosts.filter(p => p.id !== post.id);

    let related = otherPosts
      .filter(p => getPostLanguage(p) === postLang && p.category && post.category && p.category.trim().toLowerCase() === post.category.trim().toLowerCase())
      .sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime())
      .slice(0, 3);

    if (related.length === 0) {
      related = otherPosts
        .filter(p => p.category && post.category && p.category.trim().toLowerCase() === post.category.trim().toLowerCase())
        .sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime())
        .slice(0, 3);
    }

    if (related.length === 0) {
      related = otherPosts
        .filter(p => getPostLanguage(p) === postLang)
        .sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime())
        .slice(0, 2);
    }

    if (related.length === 0) {
      related = otherPosts
        .sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime())
        .slice(0, 2);
    }

    const continueReadingText = postLang === "tr" ? "OKUMAYA DEVAM ET" : "CONTINUE READING";
    const relatedInsightsText = postLang === "tr" ? "İlgili Yazılar" : "Related Insights";
    const exploreAllPostsText = postLang === "tr" ? "Tüm yazıları keşfet" : "Explore all posts";
    const readArticleText = postLang === "tr" ? "Makaleyi Oku" : "Read Article";

    let relatedCardsHtml = "";
    if (related.length > 0) {
      relatedCardsHtml = related.map((rPost) => {
        const rPostSlug = getPostSlug(rPost);
        const rPostTitle = getServerTranslation(rPost.title, postLang, rPost.language);
        const rPostCategory = getPrerenderCategory(rPost.category, postLang);
        const rPostImage = rPost.image || "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png";

        let authorName = "Resen Legal Team";
        if (rPost.authorId) {
          if (rPost.authorId === "resen-legal") {
            authorName = "Resen Legal";
          } else {
            const author = MOCK_TEAM.find((m: any) => m.id === rPost.authorId);
            if (author) {
              authorName = author.name;
            }
          }
        }

        return `
          <article style="background-color: rgba(255, 255, 255, 0.5); border: 1px solid transparent; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); padding: 1rem; display: flex; flex-direction: column; height: 100%; transition: all 0.5s ease;">
            <a href="/blog/${rPostSlug}/" style="text-decoration: none; color: inherit; display: flex; flex-direction: column; height: 100%;">
              <div style="aspect-ratio: 16/9; background-color: #f3f4f6; border-radius: 2px; overflow: hidden; margin-bottom: 1.5rem; position: relative;">
                <img src="${rPostImage}" alt="${rPostTitle.replace(/"/g, '&quot;')}" style="width: 100%; height: 100%; object-fit: cover;" referrerPolicy="no-referrer" />
              </div>
              <div style="display: flex; flex-direction: column; flex-grow: 1;">
                <div style="color: #BC9C53; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; margin-bottom: 1rem;">
                  ${rPostCategory}
                </div>
                <h4 style="font-size: 1.5rem; font-family: serif; color: #064E3B; margin: 0 0 1.5rem 0; line-height: 1.25;">
                  ${rPostTitle}
                </h4>
                <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 1.5rem; margin-top: auto; border-top: 1px solid rgba(6, 78, 59, 0.05);">
                  <div style="padding: 0.5rem 1rem; background-color: rgba(6, 78, 59, 0.05); border-radius: 2px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; font-weight: 900; color: #064E3B; display: inline-flex; align-items: center; gap: 0.5rem;">
                    ${readArticleText} →
                  </div>
                  <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; color: rgba(6, 78, 59, 0.4); display: flex; align-items: center; gap: 0.5rem;">
                    <span style="opacity: 0.5;">${postLang === "tr" ? "Yazar:" : "By"}</span>
                    <span style="color: #064E3B;">${authorName}</span>
                  </div>
                </div>
              </div>
            </a>
          </article>
        `;
      }).join("");
    }

    const relatedGridHtml = relatedCardsHtml
      ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 3rem;">
            ${relatedCardsHtml}
          </div>`
      : "";

    const relatedSectionHtml = `
      <div style="margin-top: 10rem; padding-top: 5rem; border-top: 1px solid rgba(6, 78, 59, 0.05);" class="blog-related-posts">
        <div style="display: flex; flex-direction: column; align-items: center; text-align: center; justify-content: center; margin-bottom: 4rem; max-width: 42rem; margin-left: auto; margin-right: auto; gap: 1.5rem;">
          <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
            <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.4em; font-weight: 500; color: #BC9C53; margin-bottom: 1rem; text-align: center;">
              ${continueReadingText}
            </div>
            <h3 style="font-size: 2.25rem; font-family: serif; color: #064E3B; text-align: center; margin: 0; line-height: 1.25;">
              ${relatedInsightsText}
            </h3>
          </div>
          <a href="/blog/" style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.25em; font-weight: 900; color: #BC9C53; text-decoration: none; border-bottom: 1px solid rgba(188, 156, 83, 0.25); padding-bottom: 0.5rem; display: inline-block;">
            ${exploreAllPostsText}
          </a>
        </div>
        ${relatedGridHtml}
      </div>
    `;

    // Inject the complete content structure inside #root container to bypass Client-only SPA blank spots
    const bodySkeleton = `
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif;">
        <h1 style="font-size: 2.5rem; font-weight: bold; line-height: 1.2; margin-bottom: 1rem; color: #0f172a;">${postTitle}</h1>
        <div style="font-size: 0.875rem; color: #64748b; margin-bottom: 2rem;">
          <span>Date: ${formatDateNumeric(postDate)}</span> | <span>Category: ${postCategory}</span>
        </div>
        <div style="font-size: 1.125rem; line-height: 1.75; color: #334155;">
          ${postContent}
        </div>
        ${relatedSectionHtml}
      </div>
    `;
    html = html.replace('<div id="root"></div>', `<div id="root">${bodySkeleton}</div>`);
    
    // Write out to dist/blog/:slug/index.html
    const postDir = path.join(distPath, "blog", slug);
    if (!fs.existsSync(postDir)) {
      fs.mkdirSync(postDir, { recursive: true });
    }
    const detailFilePath = path.join(postDir, "index.html");
    fs.writeFileSync(detailFilePath, html, "utf-8");
    if (fs.existsSync(detailFilePath)) {
      successfullyGeneratedBlogPosts.push(post);
      generatedBlogDetailSlugs.add(slug);
    }
  }
  console.log(`Successfully generated ${successfullyGeneratedBlogPosts.length} blog detail pages.`);

  // Prerender Services
  console.log("Prerendering service detail pages...");
  
  for (const service of mergedServices) {
    const serviceId = (service.id || "").toString().trim().toLowerCase();
    if (!serviceId) continue;
    
    let html = htmlTemplate;
    const priorityDetail = PRIORITY_SERVICES_DETAILED_CONTENT[serviceId] || null;
    const serviceTitle = getServerTranslation(service.title, "en");
    const serviceDescription = priorityDetail 
      ? priorityDetail.leadSummary.en.slice(0, 160) 
      : getServerTranslation(service.description, "en");
    const serviceCanonical = `https://resenlegal.com/service/${serviceId}/`;
    const serviceKeywords = priorityDetail 
      ? `${serviceTitle}, ${priorityDetail.metaKeywords.join(', ')}`
      : `${serviceTitle}, legal services, expert counsel, Resen Legal, legal consultancy`;
    const serviceImage = "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png";
    
    const siteName = "Resen Legal & Consultancy";
    const fullTitle = `${serviceTitle} | ${siteName}`;
    
    // Replace Head elements with dynamic properties
    html = html.replace(/<title data-static="true">.*?<\/title>/, `<title>${fullTitle}</title>`);
    html = html.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${serviceDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${serviceKeywords.replace(/"/g, '&quot;')}" />`);
    
    html = html.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="website" />`);
    html = html.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="en_US" />`);
    html = html.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${serviceDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${serviceCanonical}" />`);
    html = html.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${serviceImage}" />`);
    
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${serviceDescription.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${serviceCanonical}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${serviceImage}" />`);
    
    // Replace the default canonical tag with self-referencing canonical + reciprocal hreflang
    const serviceTrCanonical = `https://resenlegal.com/tr/service/${serviceId}/`;
    html = injectCanonicalBlock(
      html,
      buildCanonicalAndHreflang(serviceCanonical, serviceCanonical, serviceTrCanonical)
    );

    // Inject Service JSON-LD Structured Data
    const serviceStructuredData = {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": serviceTitle,
      "description": serviceDescription,
      "provider": {
        "@type": "LegalService",
        "name": "Resen Legal & Consultancy",
        "url": "https://resenlegal.com/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
        },
        "email": "info@resenlegal.com"
      }
    };
    html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(serviceStructuredData)}</script>\n</head>`);
    
    // Bullets translation or fallback
    const bulletsList = service.bullets?.en || [
      'Strategic Case Assessment',
      'Regulatory Compliance Audit',
      'High-Stakes Representation',
      'Cross-Border Legal Architecture'
    ];
    
    const bulletsHtml = bulletsList.map((feature: string) => `
      <div class="flex-1 min-w-[250px] p-4 border border-theme-border rounded-sm bg-white shadow-sm">
        <span class="font-medium text-brand-navy">✓ ${feature}</span>
      </div>
    `).join("");
    
    // Find related blog posts for this service (mirroring ServiceDetail.tsx)
    const configuredCat = service.relatedCategory?.trim();
    let matchedPosts: any[] = [];
    if (configuredCat) {
      matchedPosts = publishedPosts.filter(post => {
        const cat = post.category || '';
        return cat.toLowerCase() === configuredCat.toLowerCase() || 
               cat.toLowerCase().includes(configuredCat.toLowerCase()) || 
               configuredCat.toLowerCase().includes(cat.toLowerCase());
      });
    }
    if (matchedPosts.length === 0) {
      const serviceEnTitle = service.title?.en;
      matchedPosts = publishedPosts.filter(post => {
        const cat = post.category;
        return cat === serviceId || (serviceEnTitle && cat === serviceEnTitle);
      });
    }
    if (matchedPosts.length < 2) {
      const remaining = publishedPosts.filter(post => !matchedPosts.find(m => m.id === post.id));
      matchedPosts = [...matchedPosts, ...remaining.slice(0, 2 - matchedPosts.length)];
    }
    const relatedPostsForService = matchedPosts.slice(0, 2);

    const relatedPostsHtml = relatedPostsForService.length > 0 ? `
      <div class="mt-12 pt-8 border-t border-brand-navy/10">
        <div class="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold mb-2">Related Insights</div>
        <h4 class="text-2xl font-serif text-brand-navy mb-6">Articles & Legal Advisory</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${relatedPostsForService.map((p: any) => {
            const pSlug = getPostSlug(p);
            const pTitle = getServerTranslation(p.title, 'en', p.language);
            const pCat = getPrerenderCategory(p.category, 'en');
            const pExcerpt = getServerTranslation(p.excerpt, 'en', p.language) || '';
            return `
              <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between">
                <div>
                  <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-2">${pCat}</div>
                  <h5 class="text-lg font-serif text-brand-navy mb-2">
                    <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                  </h5>
                  <p class="text-gray-500 font-light text-xs line-clamp-2 mb-4">${pExcerpt}</p>
                </div>
                <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                  Read Article →
                </a>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const otherServicesList = mergedServices
      .filter((s: any) => (s.id || '').toString().trim().toLowerCase() !== serviceId)
      .slice(0, 5);
    const otherServicesHtml = `
      <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
        <div class="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold mb-4">Other Practice Areas</div>
        <ul class="space-y-3 text-sm">
          ${otherServicesList.map((s: any) => {
            const oId = (s.id || '').toString().trim().toLowerCase();
            const oTitle = getServerTranslation(s.title, 'en');
            return `
              <li>
                <a href="/service/${oId}/" class="text-brand-navy hover:text-brand-gold font-medium transition-colors flex items-center justify-between">
                  <span>${oTitle}</span>
                  <span class="text-brand-gold text-xs">→</span>
                </a>
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    `;

    // Inject the complete content structure inside #root container to bypass Client-only SPA blank spots
    const bodySkeleton = `
      <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
        ${navHtml}
        <main class="pt-32 pb-24 flex-grow">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <!-- Breadcrumbs / Back button -->
            <a href="/" class="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-gray-400 hover:text-brand-navy transition-colors mb-12">
              ← Back to Home
            </a>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-16">
              <div class="lg:col-span-2">
                <div class="text-brand-gold text-xs uppercase tracking-[0.4em] font-medium mb-6">
                  EXPERT PRACTICE AREA
                </div>
                <h1 class="text-5xl md:text-7xl font-serif text-brand-navy mb-8 leading-tight">
                  ${serviceTitle}
                </h1>
                
                ${priorityDetail ? `
                  <div style="margin-bottom: 2.5rem; padding: 2rem; background: #ffffff; border-left: 4px solid #BC9C53; border-radius: 2px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <p style="font-size: 1.15rem; font-family: serif; color: #064E3B; line-height: 1.7; margin: 0; font-style: italic;">
                      ${priorityDetail.leadSummary.en}
                    </p>
                  </div>
                ` : `
                  <p class="text-xl text-gray-700 font-light leading-relaxed mb-8">
                    ${serviceDescription}
                  </p>
                `}
                
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 my-8">
                  ${bulletsHtml}
                </div>

                ${priorityDetail ? `
                  <div style="margin-top: 2.5rem; display: flex; flex-direction: column; gap: 2rem;">
                    ${priorityDetail.sections.en.map((sec: any) => `
                      <section style="background: #ffffff; padding: 2.25rem; border: 1px solid rgba(6, 78, 59, 0.08); border-radius: 2px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                        <h2 style="font-size: 1.75rem; font-family: serif; color: #064E3B; margin: 0 0 0.5rem 0; font-weight: bold;">${sec.title}</h2>
                        ${sec.subtitle ? `<div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.15em; color: #BC9C53; font-weight: 600; margin-bottom: 1.25rem;">${sec.subtitle}</div>` : ""}
                        <div style="font-size: 1rem; line-height: 1.8; color: #334155;">
                          ${sec.paragraphs.map((p: string) => `<p style="margin-bottom: 1rem;">${p}</p>`).join("")}
                        </div>
                        ${sec.calloutBox ? `
                          <div style="margin-top: 1.5rem; padding: 1.25rem; background: #faf9f6; border-left: 3.5px solid #BC9C53; border-radius: 2px;">
                            <strong style="display: block; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.1em; color: #064E3B; margin-bottom: 0.5rem;">${sec.calloutBox.title}</strong>
                            <p style="font-size: 0.9rem; line-height: 1.6; color: #475569; margin: 0;">${sec.calloutBox.content}</p>
                          </div>
                        ` : ""}
                        ${sec.bulletPoints && sec.bulletPoints.length > 0 ? `
                          <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem;">
                            ${sec.bulletPoints.map((bp: any) => `
                              <div style="padding: 0.85rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 2px;">
                                <strong style="color: #064E3B; font-size: 0.875rem;">▪ ${bp.title} ${bp.statuteRef ? `<span style="font-size: 0.75rem; color: #BC9C53; font-family: monospace;">(${bp.statuteRef})</span>` : ""}</strong>
                                <p style="font-size: 0.825rem; color: #64748b; margin: 0.25rem 0 0 0; line-height: 1.5;">${bp.description}</p>
                              </div>
                            `).join("")}
                          </div>
                        ` : ""}
                      </section>
                    `).join("")}

                    ${priorityDetail.relatedArticles.en.length > 0 ? `
                      <div style="margin-top: 3rem; padding-top: 2rem; border-top: 1px solid rgba(6, 78, 59, 0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                          <div>
                            <div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.2em; color: #BC9C53; font-weight: bold; margin-bottom: 0.25rem;">CONNECTED RESEARCH & GUIDES</div>
                            <h3 style="font-size: 1.5rem; font-family: serif; color: #064E3B; margin: 0;">Specialized Legal Publications for this Practice Area</h3>
                          </div>
                          <a href="/blog/" style="display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; color: #BC9C53; text-decoration: none; margin-top: 0.125rem; white-space: nowrap;">
                            <span>All Articles</span> →
                          </a>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem;">
                          ${priorityDetail.relatedArticles.en.map((art: any) => `
                            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 2px;">
                              <span style="display: inline-block; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: #BC9C53; font-weight: bold; margin-bottom: 0.5rem;">${art.badge}</span>
                              <h4 style="font-size: 1.1rem; font-family: serif; color: #064E3B; margin: 0 0 0.5rem 0;">
                                <a href="/blog/${art.slug}/" style="color: #064E3B; text-decoration: none;">${art.title}</a>
                              </h4>
                              <p style="font-size: 0.8rem; color: #64748b; line-height: 1.5; margin-bottom: 0.75rem;">${art.description}</p>
                              <a href="/blog/${art.slug}/" style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; color: #BC9C53; text-decoration: none;">Read Article →</a>
                            </div>
                          `).join("")}
                        </div>
                      </div>
                    ` : ""}

                    ${priorityDetail.faqList.en.length > 0 ? `
                      <div style="margin-top: 3rem; padding-top: 2rem; border-top: 1px solid rgba(6, 78, 59, 0.1);">
                        <div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.2em; color: #BC9C53; font-weight: bold; margin-bottom: 0.5rem;">LEGAL FAQ</div>
                        <h3 style="font-size: 1.5rem; font-family: serif; color: #064E3B; margin: 0 0 1.5rem 0;">Frequently Addressed Matters</h3>
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                          ${priorityDetail.faqList.en.map((faq: any) => `
                            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 2px;">
                              <h4 style="font-size: 0.95rem; font-weight: bold; color: #064E3B; margin: 0 0 0.5rem 0;">${faq.question}</h4>
                              <p style="font-size: 0.85rem; color: #475569; line-height: 1.6; margin: 0;">${faq.answer}</p>
                            </div>
                          `).join("")}
                        </div>
                      </div>
                    ` : ""}
                  </div>
                ` : ""}
                
                <div class="mt-12 bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm">
                  <h3 class="text-2xl font-serif text-brand-navy mb-4">Our Methodology</h3>
                  <p class="text-gray-600 font-light leading-relaxed mb-4">
                    We handle the matters that matter through a rigorous, four-stage process that combines in-depth research, multi-disciplinary consultation, and diligent advocacy. Whether you are an enterprise seeking global stability or an individual navigating life-changing transitions, our counsel is direct, diligent, and future-proof.
                  </p>
                  <p class="text-gray-600 font-light leading-relaxed">
                    Based in Türkiye, advising and representing UK and overseas clients on Turkish law, our multidisciplinary team ensures full compliance with Turkish administrative law, international treaties, and regulatory frameworks.
                  </p>
                </div>

                ${relatedPostsHtml}
              </div>

              <aside class="space-y-6">
                <div class="p-8 bg-white border border-brand-navy/10 rounded-sm shadow-sm">
                  <div class="text-xs uppercase tracking-[0.25em] text-brand-gold font-bold mb-3">Direct Counsel</div>
                  <h4 class="text-2xl font-serif text-brand-navy mb-4">Discuss Your Legal Matter</h4>
                  <p class="text-sm text-gray-600 font-light leading-relaxed mb-6">
                    Connect directly with our specialist legal team regarding ${serviceTitle} to receive a strategic case assessment.
                  </p>
                  <a href="/#contact" class="block w-full py-3 bg-brand-navy text-white font-bold text-center text-xs uppercase tracking-widest rounded-sm hover:bg-brand-navy/90 transition-all">
                    Schedule Consultation →
                  </a>
                </div>

                ${otherServicesHtml}
              </aside>
            </div>
          </div>
        </main>
        ${footerHtml}
      </div>
    `;
    html = html.replace('<div id="root"></div>', `<div id="root">${bodySkeleton}</div>`);
    
    // Write out to dist/service/:id/index.html
    const serviceDir = path.join(distPath, "service", serviceId);
    if (!fs.existsSync(serviceDir)) {
      fs.mkdirSync(serviceDir, { recursive: true });
    }
    fs.writeFileSync(path.join(serviceDir, "index.html"), html, "utf-8");

    // Prerender Turkish counterpart: dist/tr/service/:id/index.html
    let trServiceHtml = htmlTemplate;
    const trServiceTitle = getServerTranslation(service.title, "tr");
    const trServiceDescription = priorityDetail
      ? priorityDetail.leadSummary.tr.slice(0, 160)
      : getServerTranslation(service.description, "tr");
    const trServiceKeywords = priorityDetail
      ? `${trServiceTitle}, ${priorityDetail.metaKeywords.join(", ")}, Türk hukuku, Resen Hukuk`
      : `${trServiceTitle}, hukuki danışmanlık, avukat, Resen Hukuk & Danışmanlık`;
    const trFullTitle = `${trServiceTitle} | Resen Hukuk & Danışmanlık`;

    trServiceHtml = trServiceHtml.replace('<html lang="en">', '<html lang="tr">');
    trServiceHtml = trServiceHtml.replace(/<title data-static="true">.*?<\/title>/, `<title>${trFullTitle}</title>`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${trFullTitle.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${trServiceDescription.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${trServiceKeywords.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="website" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="tr_TR" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${trFullTitle.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${trServiceDescription.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${serviceTrCanonical}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${OFFICIAL_R_OG_IMAGE}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" property="og:image:type" content="[^"]*"\s*\/?>/, `<meta property="og:image:type" content="image/png" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${trFullTitle.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${trServiceDescription.replace(/"/g, '&quot;')}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${serviceTrCanonical}" />`);
    trServiceHtml = trServiceHtml.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${OFFICIAL_R_OG_IMAGE}" />`);

    trServiceHtml = injectCanonicalBlock(
      trServiceHtml,
      buildCanonicalAndHreflang(serviceTrCanonical, serviceCanonical, serviceTrCanonical)
    );

    const trServiceStructuredData = {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": trServiceTitle,
      "description": trServiceDescription,
      "url": serviceTrCanonical,
      "inLanguage": "tr",
      "provider": {
        "@type": "LegalService",
        "name": "Resen Hukuk & Danışmanlık",
        "url": "https://resenlegal.com/tr/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
        },
        "email": "info@resenlegal.com"
      }
    };
    trServiceHtml = trServiceHtml.replace('</head>', `<script type="application/ld+json">${JSON.stringify(trServiceStructuredData)}</script>\n</head>`);

    const trBulletsList = service.bullets?.tr || [
      "Hukuki Değerlendirme ve Belge İncelemesi",
      "Mevzuat Uyumu Danışmanlığı",
      "Mahkeme ve İdari Süreç Temsili",
      "Sınır Ötesi Süreç Koordinasyonu"
    ];
    const trBulletsHtml = trBulletsList.map((feature: string) => `
      <div class="flex-1 min-w-[250px] p-4 border border-theme-border rounded-sm bg-white shadow-sm">
        <span class="font-medium text-brand-navy">✓ ${feature}</span>
      </div>
    `).join("");

    const trRelatedPostsHtml = relatedPostsForService.length > 0 ? `
      <div class="mt-12 pt-8 border-t border-brand-navy/10">
        <div class="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold mb-2">İlgili Makaleler</div>
        <h4 class="text-2xl font-serif text-brand-navy mb-6">Hukuki Değerlendirmeler ve Rehberler</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${relatedPostsForService.map((p: any) => {
            const pSlug = getPostSlug(p);
            const pTitle = getServerTranslation(p.title, "tr", p.language);
            const pCat = getPrerenderCategory(p.category, "tr");
            const pExcerpt = getServerTranslation(p.excerpt, "tr", p.language) || "";
            return `
              <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between">
                <div>
                  <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-2">${pCat}</div>
                  <h5 class="text-lg font-serif text-brand-navy mb-2">
                    <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                  </h5>
                  <p class="text-gray-500 font-light text-xs line-clamp-2 mb-4">${pExcerpt}</p>
                </div>
                <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                  Makaleyi Oku →
                </a>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    const trOtherServicesHtml = `
      <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
        <div class="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold mb-4">Diğer Uzmanlık Alanlarımız</div>
        <ul class="space-y-3 text-sm">
          ${otherServicesList.map((s: any) => {
            const oId = (s.id || "").toString().trim().toLowerCase();
            const oTitle = getServerTranslation(s.title, "tr");
            return `
              <li>
                <a href="/tr/service/${oId}/" class="text-brand-navy hover:text-brand-gold font-medium transition-colors flex items-center justify-between">
                  <span>${oTitle}</span>
                  <span class="text-brand-gold text-xs">→</span>
                </a>
              </li>
            `;
          }).join("")}
        </ul>
      </div>
    `;

    const trServiceBody = `
      <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
        ${navHtmlTr}
        <main class="pt-32 pb-24 flex-grow">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <a href="/tr/services/" class="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-gray-400 hover:text-brand-navy transition-colors mb-12">
              ← Hizmetlere Dön
            </a>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-16">
              <div class="lg:col-span-2">
                <div class="text-brand-gold text-xs uppercase tracking-[0.4em] font-medium mb-6">
                  UZMANLIK ALANI
                </div>
                <h1 class="text-5xl md:text-7xl font-serif text-brand-navy mb-8 leading-tight">
                  ${trServiceTitle}
                </h1>
                ${priorityDetail ? `
                  <div style="margin-bottom: 2.5rem; padding: 2rem; background: #ffffff; border-left: 4px solid #BC9C53; border-radius: 2px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <p style="font-size: 1.15rem; font-family: serif; color: #064E3B; line-height: 1.7; margin: 0; font-style: italic;">
                      ${priorityDetail.leadSummary.tr}
                    </p>
                  </div>
                ` : `
                  <p class="text-xl text-gray-700 font-light leading-relaxed mb-8">
                    ${trServiceDescription}
                  </p>
                `}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 my-8">
                  ${trBulletsHtml}
                </div>
                ${priorityDetail ? `
                  <div style="margin-top: 2.5rem; display: flex; flex-direction: column; gap: 2rem;">
                    ${priorityDetail.sections.tr.map((sec: any) => `
                      <section style="background: #ffffff; padding: 2.25rem; border: 1px solid rgba(6, 78, 59, 0.08); border-radius: 2px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                        <h2 style="font-size: 1.75rem; font-family: serif; color: #064E3B; margin: 0 0 0.5rem 0; font-weight: bold;">${sec.title}</h2>
                        ${sec.subtitle ? `<div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.15em; color: #BC9C53; font-weight: 600; margin-bottom: 1.25rem;">${sec.subtitle}</div>` : ""}
                        <div style="font-size: 1rem; line-height: 1.8; color: #334155;">
                          ${sec.paragraphs.map((p: string) => `<p style="margin-bottom: 1rem;">${p}</p>`).join("")}
                        </div>
                        ${sec.calloutBox ? `
                          <div style="margin-top: 1.5rem; padding: 1.25rem; background: #faf9f6; border-left: 3.5px solid #BC9C53; border-radius: 2px;">
                            <strong style="display: block; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.1em; color: #064E3B; margin-bottom: 0.5rem;">${sec.calloutBox.title}</strong>
                            <p style="font-size: 0.9rem; line-height: 1.6; color: #475569; margin: 0;">${sec.calloutBox.content}</p>
                          </div>
                        ` : ""}
                        ${sec.bulletPoints && sec.bulletPoints.length > 0 ? `
                          <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem;">
                            ${sec.bulletPoints.map((bp: any) => `
                              <div style="padding: 0.85rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 2px;">
                                <strong style="color: #064E3B; font-size: 0.875rem;">▪ ${bp.title} ${bp.statuteRef ? `<span style="font-size: 0.75rem; color: #BC9C53; font-family: monospace;">(${bp.statuteRef})</span>` : ""}</strong>
                                <p style="font-size: 0.825rem; color: #64748b; margin: 0.25rem 0 0 0; line-height: 1.5;">${bp.description}</p>
                              </div>
                            `).join("")}
                          </div>
                        ` : ""}
                      </section>
                    `).join("")}

                    ${priorityDetail.relatedArticles.tr.length > 0 ? `
                      <div style="margin-top: 3rem; padding-top: 2rem; border-top: 1px solid rgba(6, 78, 59, 0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                          <div>
                            <div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.2em; color: #BC9C53; font-weight: bold; margin-bottom: 0.25rem;">HUKUKİ REHBERLER & MAKALELER</div>
                            <h3 style="font-size: 1.5rem; font-family: serif; color: #064E3B; margin: 0;">Bu Alanla İlgili Derinlemesine İncelemelerimiz</h3>
                          </div>
                          <a href="/tr/blog/" style="display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; color: #BC9C53; text-decoration: none; margin-top: 0.125rem; white-space: nowrap;">
                            <span>Tüm Makaleler</span> →
                          </a>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem;">
                          ${priorityDetail.relatedArticles.tr.map((art: any) => `
                            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 2px;">
                              <span style="display: inline-block; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: #BC9C53; font-weight: bold; margin-bottom: 0.5rem;">${art.badge}</span>
                              <h4 style="font-size: 1.1rem; font-family: serif; color: #064E3B; margin: 0 0 0.5rem 0;">
                                <a href="/blog/${art.slug}/" style="color: #064E3B; text-decoration: none;">${art.title}</a>
                              </h4>
                              <p style="font-size: 0.8rem; color: #64748b; line-height: 1.5; margin-bottom: 0.75rem;">${art.description}</p>
                              <a href="/blog/${art.slug}/" style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold; color: #BC9C53; text-decoration: none;">Makaleyi İncele →</a>
                            </div>
                          `).join("")}
                        </div>
                      </div>
                    ` : ""}

                    ${priorityDetail.faqList.tr.length > 0 ? `
                      <div style="margin-top: 3rem; padding-top: 2rem; border-top: 1px solid rgba(6, 78, 59, 0.1);">
                        <div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.2em; color: #BC9C53; font-weight: bold; margin-bottom: 0.5rem;">HUKUKİ SSS</div>
                        <h3 style="font-size: 1.5rem; font-family: serif; color: #064E3B; margin: 0 0 1.5rem 0;">Sıkça Sorulan Hukuki Sorular</h3>
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                          ${priorityDetail.faqList.tr.map((faq: any) => `
                            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 2px;">
                              <h4 style="font-size: 0.95rem; font-weight: bold; color: #064E3B; margin: 0 0 0.5rem 0;">${faq.question}</h4>
                              <p style="font-size: 0.85rem; color: #475569; line-height: 1.6; margin: 0;">${faq.answer}</p>
                            </div>
                          `).join("")}
                        </div>
                      </div>
                    ` : ""}
                  </div>
                ` : ""}

                <div class="mt-12 bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm">
                  <h3 class="text-2xl font-serif text-brand-navy mb-4">Çalışma Metodolojimiz</h3>
                  <p class="text-gray-600 font-light leading-relaxed">
                    Resen Hukuk, her dosyada yürürlükteki mevzuatı, yerleşik yargı içtihatlarını ve idari usulleri birlikte değerlendirerek şeffaf ve yapılandırılmış hukuki danışmanlık sunar.
                  </p>
                </div>

                ${trRelatedPostsHtml}
              </div>

              <aside class="space-y-6">
                <div class="p-8 bg-white border border-brand-navy/10 rounded-sm shadow-sm">
                  <div class="text-xs uppercase tracking-[0.25em] text-brand-gold font-bold mb-3">Doğrudan Danışmanlık</div>
                  <h4 class="text-2xl font-serif text-brand-navy mb-4">Hukuki Konunuzu Değerlendirelim</h4>
                  <p class="text-sm text-gray-600 font-light leading-relaxed mb-6">
                    ${trServiceTitle} alanındaki dosyanız için uzman ekibimizle doğrudan iletişime geçerek ön değerlendirme randevusu planlayabilirsiniz.
                  </p>
                  <a href="/tr/contact/" class="block w-full py-3 bg-brand-navy text-white font-bold text-center text-xs uppercase tracking-widest rounded-sm hover:bg-brand-navy/90 transition-all">
                    Danışmanlık Talep Et →
                  </a>
                </div>
                ${trOtherServicesHtml}
              </aside>
            </div>
          </div>
        </main>
        ${footerHtmlTr}
      </div>
    `;

    trServiceHtml = trServiceHtml.replace('<div id="root"></div>', `<div id="root">${trServiceBody}</div>`);
    const trServiceDir = path.join(distPath, "tr", "service", serviceId);
    if (!fs.existsSync(trServiceDir)) {
      fs.mkdirSync(trServiceDir, { recursive: true });
    }
    fs.writeFileSync(path.join(trServiceDir, "index.html"), trServiceHtml, "utf-8");
  }

  // Prerender homepage fallback skeleton in dist/index.html
  console.log("Prerendering homepage fallback skeleton in dist/index.html...");
  const homepageSkeleton = `
    <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
      ${navHtml}
      <main class="flex-grow">
        <!-- Hero Section -->
        <section class="relative min-h-[85vh] flex items-center pt-28 pb-16 overflow-hidden">
          <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
            <div>
              <div class="text-xs uppercase tracking-[0.4em] font-medium text-brand-gold mb-6">
                RESEN LEGAL & CONSULTANCY
              </div>
              <h1 class="text-4xl sm:text-5xl md:text-7xl font-serif leading-[0.95] text-brand-navy mb-8 break-words">
                We handle the matters that matter.
              </h1>
              <p class="text-lg md:text-xl text-gray-600 max-w-lg mb-10 leading-relaxed font-light">
                Based in Türkiye, advising and representing UK and overseas clients on Turkish law, Resen Legal & Consultancy specializes in Turkish citizenship by investment, residency, corporate law, real estate, and cross-border commercial transactions.
              </p>
              <div class="flex flex-wrap gap-4">
                <a href="/#contact" class="bg-brand-navy text-white px-8 py-4 rounded-sm font-medium tracking-wide shadow-xl shadow-brand-navy/10 hover:bg-brand-navy/90 transition-all text-center">
                  GET IN TOUCH
                </a>
                <a href="/services/" class="border border-brand-navy/20 text-brand-navy px-8 py-4 rounded-sm font-medium tracking-wide hover:bg-brand-navy/5 transition-all text-center">
                  OUR PRACTICE AREAS
                </a>
              </div>
            </div>
            <div class="relative">
              <div class="aspect-video md:aspect-[4/5] bg-gray-100 overflow-hidden rounded-sm relative shadow-2xl shadow-brand-navy/20">
                <img 
                  src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2000&auto=format&fit=crop" 
                  srcset="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=640&auto=format&fit=crop 640w, https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=960&auto=format&fit=crop 960w, https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=1280&auto=format&fit=crop 1280w, https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2000&auto=format&fit=crop 2000w"
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  alt="Legal Library"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  class="w-full h-full object-cover object-center"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-brand-navy/40 to-transparent"></div>
              </div>
            </div>
          </div>
        </section>

        <!-- Practice Areas Grid -->
        <section class="py-20 bg-white border-t border-brand-navy/5">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <div class="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">Our Expertise</div>
                <h2 class="text-3xl md:text-5xl font-serif text-brand-navy">Specialized Practice Areas</h2>
              </div>
              <a href="/services/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                View All Services →
              </a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              ${mergedServices.map((s: any) => {
                const sId = (s.id || '').toString().trim().toLowerCase();
                const sTitle = getServerTranslation(s.title, 'en');
                const sDesc = getServerTranslation(s.description, 'en');
                return `
                  <div class="p-8 bg-brand-offwhite/50 border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                    <div>
                      <div class="text-brand-gold text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Practice Area</div>
                      <h3 class="text-2xl font-serif text-brand-navy mb-4">
                        <a href="/service/${sId}/" class="text-brand-navy hover:text-brand-gold transition-colors">${sTitle}</a>
                      </h3>
                      <p class="text-gray-600 font-light text-sm leading-relaxed mb-6">${sDesc}</p>
                    </div>
                    <a href="/service/${sId}/" class="text-xs uppercase tracking-widest font-black text-[#8a6f30] hover:text-brand-navy transition-colors">
                      Explore Practice Area<span class="sr-only"> about ${sTitle}</span> →
                    </a>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Firm Overview / About Section -->
        <section class="py-20 bg-brand-offwhite">
          <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">The Firm</div>
              <h2 class="text-3xl md:text-5xl font-serif text-brand-navy mb-6">Crafting Legal Solutions With Precision & Integrity</h2>
              <p class="text-gray-600 font-light text-base leading-relaxed mb-6">
                At Resen Legal & Consultancy, we bridge tradition and innovation. Based in Türkiye, advising and representing UK and overseas clients on Turkish law, our firm handles complex Turkish citizenship by investment, residency applications, corporate restructuring, real estate transactions, and high-stakes commercial disputes.
              </p>
              <div class="flex gap-4">
                <a href="/about/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                  Learn More About Our Firm →
                </a>
              </div>
            </div>
            <div class="space-y-6">
              <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
                <h4 class="font-serif text-xl text-brand-navy mb-2">Leadership & Experience</h4>
                <p class="text-sm text-gray-500 font-light leading-relaxed mb-4">
                  Led by Mr. Fetanet Darıoğlu, our attorneys bring decades of collective jurisprudence and international consultancy to high-net-worth individuals and corporate entities.
                </p>
                <a href="/team/" class="text-xs uppercase tracking-widest font-bold text-brand-navy hover:text-brand-gold transition-colors">
                  Meet Our Team →
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- Latest Insights Section -->
        <section class="py-20 bg-white">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <div class="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">Advisory & Commentary</div>
                <h2 class="text-3xl md:text-5xl font-serif text-brand-navy">Latest Legal Insights</h2>
              </div>
              <a href="/blog/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                Explore All Insights →
              </a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
              ${publishedPosts.slice(0, 3).map((p: any) => {
                const pSlug = getPostSlug(p);
                const pTitle = getServerTranslation(p.title, 'en', p.language);
                const pCat = getPrerenderCategory(p.category, 'en');
                const pExcerpt = getServerTranslation(p.excerpt, 'en', p.language) || '';
                return `
                  <article class="p-6 bg-brand-offwhite/40 border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between">
                    <div>
                      <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-2">${pCat}</div>
                      <h3 class="text-xl font-serif text-brand-navy mb-3">
                        <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                      </h3>
                      <p class="text-gray-500 font-light text-xs line-clamp-3 mb-6">${pExcerpt}</p>
                    </div>
                    <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                      Read Analysis →
                    </a>
                  </article>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      </main>
      ${footerHtml}
    </div>
  `;
  let homepageHtml = htmlTemplate.replace('<div id="root"></div>', `<div id="root">${homepageSkeleton}</div>`);
  const homepageStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://resenlegal.com/#website",
        "url": "https://resenlegal.com/",
        "name": "Resen Legal & Consultancy",
        "description": "Based in Türkiye, advising and representing UK and overseas clients on Turkish law."
      },
      {
        "@type": "LegalService",
        "@id": "https://resenlegal.com/#organization",
        "name": "Resen Legal & Consultancy",
        "url": "https://resenlegal.com/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
        },
        "image": "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png",
        "description": "Based in Türkiye, advising and representing UK and overseas clients on Turkish law across citizenship by investment, residency, corporate law, real estate, and cross-border commercial transactions.",
        "email": "info@resenlegal.com",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Istanbul",
          "addressCountry": "TR"
        }
      },
      {
        "@type": "Person",
        "@id": "https://resenlegal.com/#fetanet-darioglu",
        "name": "Fetanet Darıoğlu",
        "alternateName": [
          "Fetanet Darioglu",
          "Mr. Fetanet Darıoğlu",
          "Mr. Fetanet Darioglu",
          "Av. Fetanet Darıoğlu"
        ],
        "honorificPrefix": "Mr.",
        "gender": "https://schema.org/Male",
        "pronouns": "he/him",
        "jobTitle": "Founder & Principal Lawyer",
        "email": "fetanet@resenlegal.com",
        "image": "https://res.cloudinary.com/dlrsifk2y/image/upload/f_auto,q_auto/fetanet_y230cj",
        "url": "https://resenlegal.com/#team",
        "worksFor": {
          "@id": "https://resenlegal.com/#organization"
        },
        "knowsLanguage": ["Turkish", "English"]
      }
    ]
  };
  homepageHtml = injectCanonicalBlock(
    homepageHtml,
    buildCanonicalAndHreflang("https://resenlegal.com/", "https://resenlegal.com/", "https://resenlegal.com/tr/")
  );
  homepageHtml = homepageHtml.replace('</head>', `<script type="application/ld+json">${JSON.stringify(homepageStructuredData)}</script>\n</head>`);
  fs.writeFileSync(templatePath, homepageHtml, "utf-8");

  // Prerender Turkish homepage: dist/tr/index.html
  console.log("Prerendering Turkish homepage in dist/tr/index.html...");
  const trHomeTitle = "Resen Hukuk & Danışmanlık | Önemli Meseleleri Sizin İçin Çözüyoruz.";
  const trHomeDescription = "Yabancılar ve vatandaşlık hukuku, gayrimenkul, miras, aile hukuku, şirketler hukuku ve KVKK/GDPR uyumu alanlarında uluslararası ve yerel müvekkiller için uzman Türk hukuku danışmanlığı.";
  const trHomeKeywords = "hukuki danışmanlık, yabancılar hukuku, vatandaşlık hukuku, şirketler hukuku, gayrimenkul hukuku, miras hukuku, KVKK uyumu, Türk hukuku, Resen Hukuk";
  const trCanonicalHome = "https://resenlegal.com/tr/";

  const trPrioritizedPosts = [...publishedPosts].sort((a, b) => {
    const aIsTr = (a.language || "").toLowerCase().startsWith("tr") ? 0 : 1;
    const bIsTr = (b.language || "").toLowerCase().startsWith("tr") ? 0 : 1;
    if (aIsTr !== bIsTr) return aIsTr - bIsTr;
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
  });

  const trHomepageSkeleton = `
    <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
      ${navHtmlTr}
      <main class="flex-grow">
        <section class="relative min-h-[85vh] flex items-center pt-28 pb-16 overflow-hidden">
          <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
            <div>
              <div class="text-xs uppercase tracking-[0.4em] font-medium text-brand-gold mb-6">
                RESEN HUKUK & DANIŞMANLIK
              </div>
              <h1 class="text-4xl sm:text-5xl md:text-7xl font-serif leading-[0.95] text-brand-navy mb-8 break-words">
                Önemli meseleleri sizin için çözüyoruz.
              </h1>
              <p class="text-lg md:text-xl text-gray-600 max-w-lg mb-10 leading-relaxed font-light">
                Türkiye merkezli olarak yurt içi ve yurt dışındaki müvekkillere vatandaşlık ve yabancılar hukuku, gayrimenkul, miras, aile hukuku, şirketler hukuku ve KVKK/GDPR uyumu alanlarında stratejik Türk hukuku danışmanlığı sunuyoruz.
              </p>
              <div class="flex flex-wrap gap-4">
                <a href="/tr/contact/" class="bg-brand-navy text-white px-8 py-4 rounded-sm font-medium tracking-wide shadow-xl shadow-brand-navy/10 hover:bg-brand-navy/90 transition-all text-center">
                  İLETİŞİME GEÇİN
                </a>
                <a href="/tr/services/" class="border border-brand-navy/20 text-brand-navy px-8 py-4 rounded-sm font-medium tracking-wide hover:bg-brand-navy/5 transition-all text-center">
                  ÇALIŞMA ALANLARIMIZ
                </a>
              </div>
            </div>
            <div class="relative">
              <div class="aspect-video md:aspect-[4/5] bg-gray-100 overflow-hidden rounded-sm relative shadow-2xl shadow-brand-navy/20">
                <img
                  src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2000&auto=format&fit=crop"
                  alt="Hukuk Kütüphanesi"
                  loading="eager"
                  class="w-full h-full object-cover object-center"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-brand-navy/40 to-transparent"></div>
              </div>
            </div>
          </div>
        </section>

        <section class="py-20 bg-white border-t border-brand-navy/5">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <div class="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">Uzmanlık Alanlarımız</div>
                <h2 class="text-3xl md:text-5xl font-serif text-brand-navy">Hukuki Hizmetlerimiz</h2>
              </div>
              <a href="/tr/services/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                Tüm Hizmetleri Gör →
              </a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              ${mergedServices.map((s: any) => {
                const sId = (s.id || "").toString().trim().toLowerCase();
                const sTitle = getServerTranslation(s.title, "tr");
                const sDesc = getServerTranslation(s.description, "tr");
                return `
                  <div class="p-8 bg-brand-offwhite/50 border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                    <div>
                      <div class="text-brand-gold text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Çalışma Alanı</div>
                      <h3 class="text-2xl font-serif text-brand-navy mb-4">
                        <a href="/tr/service/${sId}/" class="text-brand-navy hover:text-brand-gold transition-colors">${sTitle}</a>
                      </h3>
                      <p class="text-gray-600 font-light text-sm leading-relaxed mb-6">${sDesc}</p>
                    </div>
                    <a href="/tr/service/${sId}/" class="text-xs uppercase tracking-widest font-black text-[#8a6f30] hover:text-brand-navy transition-colors">
                      Detayları İncele<span class="sr-only"> — ${sTitle}</span> →
                    </a>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </section>

        <section class="py-20 bg-brand-offwhite">
          <div class="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">Büromuz</div>
              <h2 class="text-3xl md:text-5xl font-serif text-brand-navy mb-6">Güven ve Hassasiyetle Yapılandırılmış Hukuki Çözümler</h2>
              <p class="text-gray-600 font-light text-base leading-relaxed mb-6">
                Resen Hukuk & Danışmanlık, Türkiye'de ve başta İngiltere olmak üzere yurt dışında yerleşik bireylere, ailelere ve şirketlere Türk hukuku kapsamında kapsamlı dava takibi ve danışmanlık hizmeti sunar.
              </p>
              <a href="/tr/about/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                Büromuz Hakkında Daha Fazla Bilgi →
              </a>
            </div>
            <div class="space-y-6">
              <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
                <h4 class="font-serif text-xl text-brand-navy mb-2">Liderlik ve Deneyim</h4>
                <p class="text-sm text-gray-500 font-light leading-relaxed mb-4">
                  Kurucu avukatımız Av. Fetanet Darıoğlu liderliğindeki ekibimiz, bireysel ve kurumsal müvekkiller için sınır ötesi ve yerel uyuşmazlıklarda uzman temsil sağlar.
                </p>
                <a href="/tr/team/" class="text-xs uppercase tracking-widest font-bold text-brand-navy hover:text-brand-gold transition-colors">
                  Ekibimizle Tanışın →
                </a>
              </div>
            </div>
          </div>
        </section>

        <section class="py-20 bg-white">
          <div class="max-w-7xl mx-auto px-6 lg:px-12">
            <div class="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <div class="text-xs uppercase tracking-[0.3em] font-medium text-brand-gold mb-3">Güncel Yayınlar</div>
                <h2 class="text-3xl md:text-5xl font-serif text-brand-navy">Son Hukuki Değerlendirmeler</h2>
              </div>
              <a href="/tr/blog/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                Tüm Yazıları İncele →
              </a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
              ${trPrioritizedPosts.slice(0, 3).map((p: any) => {
                const pSlug = getPostSlug(p);
                const pTitle = getServerTranslation(p.title, "tr", p.language);
                const pCat = getPrerenderCategory(p.category, "tr");
                const pExcerpt = getServerTranslation(p.excerpt, "tr", p.language) || "";
                return `
                  <article class="p-6 bg-brand-offwhite/40 border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between">
                    <div>
                      <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-2">${pCat}</div>
                      <h3 class="text-xl font-serif text-brand-navy mb-3">
                        <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                      </h3>
                      <p class="text-gray-500 font-light text-xs line-clamp-3 mb-6">${pExcerpt}</p>
                    </div>
                    <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                      Makaleyi Oku →
                    </a>
                  </article>
                `;
              }).join("")}
            </div>
          </div>
        </section>
      </main>
      ${footerHtmlTr}
    </div>
  `;

  let trHomepageHtml = htmlTemplate;
  trHomepageHtml = trHomepageHtml.replace('<html lang="en">', '<html lang="tr">');
  trHomepageHtml = trHomepageHtml.replace(/<title data-static="true">.*?<\/title>/, `<title>${trHomeTitle}</title>`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${trHomeTitle.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${trHomeDescription.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${trHomeKeywords.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="website" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="tr_TR" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${trHomeTitle.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${trHomeDescription.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${trCanonicalHome}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${OFFICIAL_R_OG_IMAGE}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" property="og:image:type" content="[^"]*"\s*\/?>/, `<meta property="og:image:type" content="image/png" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${trHomeTitle.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${trHomeDescription.replace(/"/g, '&quot;')}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${trCanonicalHome}" />`);
  trHomepageHtml = trHomepageHtml.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${OFFICIAL_R_OG_IMAGE}" />`);
  trHomepageHtml = injectCanonicalBlock(
    trHomepageHtml,
    buildCanonicalAndHreflang(trCanonicalHome, "https://resenlegal.com/", trCanonicalHome)
  );
  const trHomepageStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://resenlegal.com/tr/#website",
        "url": trCanonicalHome,
        "name": "Resen Hukuk & Danışmanlık",
        "inLanguage": "tr",
        "description": trHomeDescription
      },
      {
        "@type": "LegalService",
        "@id": "https://resenlegal.com/#organization",
        "name": "Resen Hukuk & Danışmanlık",
        "url": trCanonicalHome,
        "logo": {
          "@type": "ImageObject",
          "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
        },
        "image": OFFICIAL_R_OG_IMAGE,
        "description": trHomeDescription,
        "email": "info@resenlegal.com",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Istanbul",
          "addressCountry": "TR"
        }
      }
    ]
  };
  trHomepageHtml = trHomepageHtml.replace('</head>', `<script type="application/ld+json">${JSON.stringify(trHomepageStructuredData)}</script>\n</head>`);
  trHomepageHtml = trHomepageHtml.replace('<div id="root"></div>', `<div id="root">${trHomepageSkeleton}</div>`);

  const trDistDir = path.join(distPath, "tr");
  if (!fs.existsSync(trDistDir)) {
    fs.mkdirSync(trDistDir, { recursive: true });
  }
  fs.writeFileSync(path.join(trDistDir, "index.html"), trHomepageHtml, "utf-8");

  // Prerender 4 static pages
  console.log("Prerendering static pages (/about, /team, /services, /blog, /resen-gate)...");
  const staticPages = [
    {
      path: "about",
      title: "About Us | Resen Legal & Consultancy",
      description: "Turkish lawyers advising international & UK clients on inheritance, property, Mavi Kart, divorce recognition, and cross-border legal matters in Turkey.",
      keywords: "Turkish lawyers, Turkish law UK clients, inheritance law Turkey, property disputes Turkey, Mavi Kart lawyer, UK divorce recognition Turkey, Resen Legal",
      canonical: "https://resenlegal.com/about/",
      image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80",
    },
    {
      path: "team",
      title: "Our Team | Resen Legal & Consultancy",
      description: "Meet our expert team of legal professionals at Resen Legal & Consultancy. Excellence, diversity, and commitment to client success.",
      keywords: "legal team, expert lawyers, immigration lawyers, corporate law experts Turkey, Resen Legal team",
      canonical: "https://resenlegal.com/team/",
      image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80",
    },
    {
      path: "services",
      title: "Services | Resen Legal & Consultancy",
      description: "Explore our wide range of specialized legal services including immigration law, corporate consultancy, intellectual property, and GDPR compliance.",
      keywords: "legal services, immigration consultancy, corporate law, GDPR compliance, intellectual property law Turkey",
      canonical: "https://resenlegal.com/services/",
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80",
    },
    {
      path: "blog",
      title: "Blog | Resen Legal & Consultancy",
      description: "Stay updated with the latest legal insights, advisory, and professional commentary from our experts at Resen Legal & Consultancy.",
      keywords: "legal blog, law updates, legal insights, immigration news, corporate law articles, GDPR advice",
      canonical: "https://resenlegal.com/blog/",
      image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80",
    },
    {
      path: "contact",
      title: "Contact Us | Resen Legal & Consultancy",
      description: "Based in Türkiye, advising and representing UK and overseas clients on Turkish law. Contact Resen Legal & Consultancy to schedule a confidential legal consultation in immigration, corporate, real estate, and inheritance law.",
      keywords: "contact Resen Legal, legal consultation Turkey, Turkish law firm Türkiye, immigration lawyer Turkey consultation, Resen Legal email",
      canonical: "https://resenlegal.com/contact/",
      image: "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png",
    },
    {
      path: "glossary",
      title: "Turkish–English Legal Glossary | Resen Legal & Consultancy",
      description: "Search 2,067 Turkish to English legal terms covering citizenship, immigration, real estate, inheritance, corporate, and KVKK data protection terminology in Türkiye.",
      keywords: "Turkish English legal glossary, Turkish legal dictionary, hukuk sözlüğü, İzale-i Şuyu English, Tahdit Kodu meaning, Mavi Kart Law 5901, Veraset İlamı English, Tapu İncelemesi, KVKK",
      canonical: "https://resenlegal.com/glossary/",
      image: "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png",
    },
    {
      path: "resen-gate",
      title: "Resen Gate | Resen Legal & Consultancy",
      description: "Secure administrator access panel for Resen Legal & Consultancy CMS.",
      keywords: "admin, cms, login",
      canonical: "https://resenlegal.com/resen-gate/",
      image: "https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png",
      robots: "noindex, nofollow",
    }
  ];

  // Load static legal glossary JSON for /glossary/ prerendering and DefinedTermSet schema
  let glossaryEntries: Array<{ tr: string; en: string }> = [];
  try {
    const glossaryPath = path.join(process.cwd(), "src", "data", "legalGlossary.json");
    if (fs.existsSync(glossaryPath)) {
      const parsedGlossary = JSON.parse(fs.readFileSync(glossaryPath, "utf-8"));
      if (Array.isArray(parsedGlossary)) {
        glossaryEntries = parsedGlossary;
      }
    }
  } catch (glossaryErr: any) {
    console.log("Could not read src/data/legalGlossary.json during prerender:", glossaryErr?.message || glossaryErr);
  }

  for (const page of staticPages) {
    let html = htmlTemplate;
    const fullTitle = page.title;
    
    // Replace Head elements with dynamic properties
    html = html.replace(/<title data-static="true">.*?<\/title>/, `<title>${fullTitle}</title>`);
    html = html.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${page.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${page.keywords.replace(/"/g, '&quot;')}" />`);
    
    html = html.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="website" />`);
    html = html.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="en_US" />`);
    html = html.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${page.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${page.canonical}" />`);
    const pageSocialThumbnail = getSocialThumbnailUrl(page.image);
    const pageImageType = pageSocialThumbnail.includes(".png") ? "image/png" : "image/jpeg";
    html = html.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${pageSocialThumbnail}" />`);
    html = html.replace(/<meta data-static="true" property="og:image:type" content="[^"]*"\s*\/?>/, `<meta property="og:image:type" content="${pageImageType}" />`);
    
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${fullTitle.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${page.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${page.canonical}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${pageSocialThumbnail}" />`);
    
    // Replace the default canonical tag (with reciprocal hreflang for public bilingual static pages)
    if (page.path !== "resen-gate") {
      const trPageCanonical = `https://resenlegal.com/tr/${page.path}/`;
      html = injectCanonicalBlock(
        html,
        buildCanonicalAndHreflang(page.canonical, page.canonical, trPageCanonical)
      );
    } else if (html.includes('<link rel="canonical" href="https://resenlegal.com/" />')) {
      html = html.replace('<link rel="canonical" href="https://resenlegal.com/" />', `<link rel="canonical" href="${page.canonical}" />`);
    } else {
      html = html.replace('</head>', `<link rel="canonical" href="${page.canonical}" />\n</head>`);
    }

    // Inject robots meta if configured
    if ('robots' in page && page.robots) {
      html = html.replace('</head>', `<meta name="robots" content="${page.robots}" />\n</head>`);
    }

    // Inject static page JSON-LD Structured Data
    let staticStructuredData: any = null;
    if (page.path === "about") {
      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "name": "About Us | Resen Legal & Consultancy",
        "url": "https://resenlegal.com/about/",
        "description": page.description,
        "isPartOf": {
          "@type": "WebSite",
          "name": "Resen Legal & Consultancy",
          "url": "https://resenlegal.com/"
        }
      };
    } else if (page.path === "services") {
      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Services | Resen Legal & Consultancy",
        "url": "https://resenlegal.com/services/",
        "description": page.description,
        "mainEntity": {
          "@type": "ItemList",
          "name": "Legal Services Catalog",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "url": "https://resenlegal.com/service/citizenship-immigration-law/",
              "name": "Citizenship & Immigration Law"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "url": "https://resenlegal.com/service/commercial-corporate-law/",
              "name": "Commercial & Corporate Law"
            },
            {
              "@type": "ListItem",
              "position": 3,
              "url": "https://resenlegal.com/service/real-estate-property-law/",
              "name": "Real Estate & Property Law"
            },
            {
              "@type": "ListItem",
              "position": 4,
              "url": "https://resenlegal.com/service/global-mobility-visa/",
              "name": "Global Mobility & Visa Services"
            },
            {
              "@type": "ListItem",
              "position": 5,
              "url": "https://resenlegal.com/service/inheritance-private-client/",
              "name": "Inheritance & Private Client Services"
            },
            {
              "@type": "ListItem",
              "position": 6,
              "url": "https://resenlegal.com/service/family-matrimonial-law/",
              "name": "Family & Matrimonial Law"
            },
            {
              "@type": "ListItem",
              "position": 7,
              "url": "https://resenlegal.com/service/data-protection-law/",
              "name": "Data Protection & KVKK Law"
            },
            {
              "@type": "ListItem",
              "position": 8,
              "url": "https://resenlegal.com/service/human-rights-administrative/",
              "name": "Human Rights & Administrative Law"
            },
            {
              "@type": "ListItem",
              "position": 9,
              "url": "https://resenlegal.com/service/labor-employment-law/",
              "name": "Labor & Employment Law"
            }
          ]
        }
      };
    } else if (page.path === "team") {
      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "name": "Our Team | Resen Legal & Consultancy",
        "url": "https://resenlegal.com/team/",
        "description": page.description,
        "mainEntity": {
          "@type": "ItemList",
          "name": "Legal Professionals",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "item": {
                "@type": "Person",
                "@id": "https://resenlegal.com/#fetanet-darioglu",
                "name": "Fetanet Darıoğlu",
                "alternateName": [
                  "Fetanet Darioglu",
                  "Mr. Fetanet Darıoğlu",
                  "Mr. Fetanet Darioglu",
                  "Av. Fetanet Darıoğlu"
                ],
                "honorificPrefix": "Mr.",
                "gender": "https://schema.org/Male",
                "pronouns": "he/him",
                "jobTitle": "Founder & Principal Lawyer",
                "email": "fetanet@resenlegal.com",
                "image": "https://res.cloudinary.com/dlrsifk2y/image/upload/f_auto,q_auto/fetanet_y230cj",
                "url": "https://resenlegal.com/#team",
                "worksFor": {
                  "@id": "https://resenlegal.com/#organization"
                },
                "knowsLanguage": ["Turkish", "English"]
              }
            },
            {
              "@type": "ListItem",
              "position": 2,
              "item": {
                "@type": "Person",
                "name": "Yunus Emre Çakmak",
                "jobTitle": "Senior Lawyer",
                "email": "yunusemre@resenlegal.com"
              }
            },
            {
              "@type": "ListItem",
              "position": 3,
              "item": {
                "@type": "Person",
                "name": "Kerim Said Akyüz",
                "jobTitle": "Senior Lawyer",
                "email": "kerimsaid@resenlegal.com"
              }
            }
          ]
        }
      };
    } else if (page.path === "blog") {
      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": "Blog | Resen Legal & Consultancy",
        "url": "https://resenlegal.com/blog/",
        "description": page.description,
        "publisher": {
          "@type": "Organization",
          "name": "Resen Legal & Consultancy",
          "logo": {
            "@type": "ImageObject",
            "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
          }
        }
      };
    } else if (page.path === "contact") {
      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "name": "Contact Us | Resen Legal & Consultancy",
        "url": "https://resenlegal.com/contact/",
        "description": page.description,
        "mainEntity": {
          "@type": "LegalService",
          "name": "Resen Legal & Consultancy",
          "url": "https://resenlegal.com/",
          "email": "info@resenlegal.com",
          "areaServed": ["Turkey", "United Kingdom", "European Union"]
        },
        "isPartOf": {
          "@type": "WebSite",
          "name": "Resen Legal & Consultancy",
          "url": "https://resenlegal.com/"
        }
      };
    } else if (page.path === "glossary") {
      const coreGlossaryTerms = [
        { tr: "İzale-i Şuyu", en: "Dissolution of Joint Ownership (Partition Lawsuit)" },
        { tr: "Tahdit Kodu", en: "Restriction Code" },
        { tr: "Mavi Kart", en: "Blue Card (Law No. 5901)" },
        { tr: "Veraset İlamı", en: "Certificate of Inheritance" },
        { tr: "Tapu İncelemesi", en: "Title Deed Due Diligence" },
        { tr: "KVKK", en: "Turkish Personal Data Protection Law (KVKK)" }
      ];
      const schemaTerms = [
        ...coreGlossaryTerms,
        ...glossaryEntries.slice(5, 30)
      ].map((item) => ({
        "@type": "DefinedTerm",
        "name": item.tr,
        "alternateName": item.en,
        "inDefinedTermSet": "https://resenlegal.com/glossary/"
      }));

      staticStructuredData = {
        "@context": "https://schema.org",
        "@type": "DefinedTermSet",
        "name": "Turkish–English Legal Glossary | Resen Legal & Consultancy",
        "description": page.description,
        "url": "https://resenlegal.com/glossary/",
        "inLanguage": ["tr", "en"],
        "publisher": {
          "@type": "Organization",
          "name": "Resen Legal & Consultancy",
          "url": "https://resenlegal.com/"
        },
        "hasDefinedTerm": schemaTerms
      };
    }

    if (staticStructuredData) {
      html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(staticStructuredData)}</script>\n</head>`);
    }

    // Inject the complete content structure inside #root container to bypass Client-only SPA blank spots
    const headingText = page.title.split(" | ")[0];
    let bodySkeleton = "";

    if (page.path === "blog") {
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
          ${navHtml}
          <main class="pt-24 flex-grow">
            <div class="relative h-[35vh] min-h-[280px] w-full bg-brand-navy flex items-center justify-center overflow-hidden">
              <div class="absolute inset-0 opacity-20">
                <img src="${page.image}" alt="${headingText}" class="w-full h-full object-cover" />
              </div>
              <div class="relative z-10 text-center px-6">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold mb-4 font-bold">LEGAL INSIGHTS & ADVISORY</div>
                <h1 class="text-4xl md:text-6xl font-serif text-white mb-4">${headingText}</h1>
                <div class="w-24 h-1 bg-brand-gold mx-auto mb-4"></div>
                <p class="text-sm md:text-base text-brand-offwhite/80 max-w-2xl mx-auto font-light leading-relaxed">${page.description}</p>
              </div>
            </div>

            <!-- Static Crawlable Blog Archive Section -->
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="flex items-center justify-between mb-10 pb-4 border-b border-brand-navy/10">
                <div>
                  <div class="text-[10px] uppercase tracking-[0.25em] text-brand-gold font-bold mb-1">LEGAL INSIGHTS ARCHIVE</div>
                  <h2 class="text-2xl sm:text-3xl font-serif text-brand-navy font-bold">All Published Legal Commentary</h2>
                </div>
                <div class="text-xs uppercase tracking-wider font-semibold text-gray-500">${successfullyGeneratedBlogPosts.length} Published Articles</div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${successfullyGeneratedBlogPosts.map((p: any) => {
                  const pSlug = getPostSlug(p);
                  const pTitle = getServerTranslation(p.title, 'en', p.language);
                  const pCat = getPrerenderCategory(p.category, 'en');
                  const pExcerpt = getServerTranslation(p.excerpt, 'en', p.language) || '';
                  const pDate = p.date || '';
                  return `
                    <article class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                      <div>
                        <div class="flex items-center justify-between gap-2 mb-3">
                          <span class="text-brand-gold text-[10px] uppercase tracking-wider font-bold">${pCat}</span>
                          <time class="text-gray-400 text-xs">${formatDateNumeric(pDate)}</time>
                        </div>
                        <h3 class="text-xl font-serif text-brand-navy mb-3 leading-snug">
                          <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                        </h3>
                        <p class="text-gray-500 font-light text-xs line-clamp-3 mb-6">${pExcerpt}</p>
                      </div>
                      <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                        Read Analysis →
                      </a>
                    </article>
                  `;
                }).join('')}
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else if (page.path === "services") {
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
          ${navHtml}
          <main class="pt-24 flex-grow">
            <!-- Services Banner -->
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">PRACTICE AREAS & CONSULTANCY</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${headingText}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${page.description}</p>
              </div>
            </div>

            <!-- Services Grid -->
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${mergedServices.map((s: any) => {
                  const sId = (s.id || '').toString().trim().toLowerCase();
                  const sTitle = getServerTranslation(s.title, 'en');
                  const sDesc = getServerTranslation(s.description, 'en');
                  const sBullets = s.bullets?.en || [];
                  return `
                    <div class="p-8 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                      <div>
                        <div class="text-brand-gold text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Practice Area</div>
                        <h2 class="text-2xl font-serif text-brand-navy mb-4">
                          <a href="/service/${sId}/" class="text-brand-navy hover:text-brand-gold transition-colors">${sTitle}</a>
                        </h2>
                        <p class="text-gray-600 font-light text-sm leading-relaxed mb-6">${sDesc}</p>
                        ${sBullets.length > 0 ? `
                          <ul class="space-y-2 mb-6 text-xs text-gray-500">
                            ${sBullets.slice(0, 3).map((b: string) => `<li class="flex items-center gap-2"><span class="text-brand-gold">✓</span> <span>${b}</span></li>`).join('')}
                          </ul>
                        ` : ''}
                      </div>
                      <a href="/service/${sId}/" class="text-xs uppercase tracking-widest font-black text-[#8a6f30] hover:text-brand-navy transition-colors">
                        Explore Details<span class="sr-only"> about ${sTitle}</span> →
                      </a>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <!-- Consultation CTA -->
            <section class="py-16 bg-brand-offwhite border-t border-brand-navy/10">
              <div class="max-w-4xl mx-auto px-6 text-center">
                <h3 class="text-3xl font-serif text-brand-navy mb-4">Require Bespoke Legal Representation?</h3>
                <p class="text-gray-600 font-light leading-relaxed mb-8">
                  Based in Türkiye, advising and representing UK and overseas clients on Turkish law. Contact our senior advocates to discuss your commercial, citizenship, or private client matter confidentially.
                </p>
                <a href="/contact/" class="inline-block px-8 py-4 bg-brand-navy text-white text-xs uppercase tracking-widest font-bold rounded-sm hover:bg-brand-gold hover:text-brand-navy transition-all">
                  Schedule an Initial Consultation
                </a>
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else if (page.path === "about") {
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
          ${navHtml}
          <main class="pt-24 flex-grow">
            <!-- About Banner -->
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">ABOUT RESEN LEGAL</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${headingText}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${page.description}</p>
              </div>
            </div>

            <!-- About Content Section -->
            <section class="max-w-5xl mx-auto px-6 lg:px-12 py-16">
              <div class="space-y-12">
                <div>
                  <div class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-3">Our Mission</div>
                  <h2 class="text-3xl md:text-4xl font-serif text-brand-navy mb-6">Navigating Complexity With Global Perspective</h2>
                  <p class="text-lg text-gray-700 font-light leading-relaxed mb-6">
                    Resen Legal & Consultancy was founded with a singular dedication: delivering uncompromised legal counsel across Turkish and international jurisdictions. Operating at the intersection of European commerce and Turkish jurisprudence, we guide corporations, investors, and high-net-worth families through their most critical legal milestones.
                  </p>
                  <p class="text-gray-600 font-light leading-relaxed">
                    Our core focus encompasses Turkish citizenship by investment, cross-border corporate governance, real estate acquisition, private client inheritance, and commercial dispute resolution. Based in Türkiye, advising and representing UK and overseas clients on Turkish law, we provide structured cross-border accessibility.
                  </p>
                </div>

                <!-- Three Core Pillars -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-brand-navy/10">
                  <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
                    <h3 class="font-serif text-xl text-brand-navy mb-3">Precision & Mastery</h3>
                    <p class="text-sm text-gray-600 font-light leading-relaxed">
                      Every contract, filing, and brief is drafted to the highest standards of international jurisprudence and local administrative compliance.
                    </p>
                  </div>
                  <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
                    <h3 class="font-serif text-xl text-brand-navy mb-3">Discretion & Trust</h3>
                    <p class="text-sm text-gray-600 font-light leading-relaxed">
                      We protect our clients' confidential interests and assets with rigorous institutional security protocols and fiduciary loyalty.
                    </p>
                  </div>
                  <div class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm">
                    <h3 class="font-serif text-xl text-brand-navy mb-3">Cross-Border Synergy</h3>
                    <p class="text-sm text-gray-600 font-light leading-relaxed">
                      Connecting Turkish commercial opportunities with European, Gulf, and international private wealth management.
                    </p>
                  </div>
                </div>

                <!-- Internal Navigation CTA Links -->
                <div class="pt-8 border-t border-brand-navy/10 flex flex-wrap items-center justify-between gap-6">
                  <div class="flex flex-wrap gap-6">
                    <a href="/services/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                      Our Practice Areas →
                    </a>
                    <a href="/team/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                      Meet The Team →
                    </a>
                    <a href="/blog/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                      Read Legal Insights →
                    </a>
                  </div>
                  <a href="/contact/" class="px-6 py-3 bg-brand-navy text-white text-xs uppercase tracking-widest font-bold rounded-sm hover:bg-brand-navy/90 transition-all">
                    Contact Our Advocates
                  </a>
                </div>
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else if (page.path === "team") {
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
          ${navHtml}
          <main class="pt-24 flex-grow">
            <!-- Team Banner -->
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">ATTORNEYS & COUNSEL</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${headingText}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${page.description}</p>
              </div>
            </div>

            <!-- Team Members Grid -->
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${MOCK_TEAM.map((member: any) => {
                  const memberName = member.name;
                  const memberRole = getServerTranslation(member.role, 'en');
                  const memberBio = getServerTranslation(member.bio, 'en');
                  return `
                    <div class="p-8 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                      <div>
                        <div class="aspect-square bg-gray-100 rounded-sm mb-6 overflow-hidden">
                          <img src="${member.image}" alt="${memberName}" class="w-full h-full object-cover object-top" />
                        </div>
                        <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-1">${memberRole}</div>
                        <h2 class="text-2xl font-serif text-brand-navy mb-3">${memberName}</h2>
                        <p class="text-gray-600 font-light text-xs leading-relaxed mb-4">${memberBio}</p>
                        ${member.email ? `
                          <p class="text-xs text-brand-gold font-medium mb-4"><a href="mailto:${member.email}" class="hover:underline">${member.email}</a></p>
                        ` : ''}
                      </div>
                      <a href="/contact/" class="text-xs uppercase tracking-widest font-black text-brand-navy hover:text-brand-gold transition-colors">
                        Request Consultation →
                      </a>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Internal Links Section -->
              <div class="mt-16 p-8 bg-brand-offwhite rounded-sm border border-brand-navy/5 flex flex-col sm:flex-row justify-between items-center gap-6">
                <div>
                  <h3 class="font-serif text-xl text-brand-navy mb-1">Explore Firm Expertise</h3>
                  <p class="text-xs text-gray-500 font-light">Learn more about our practice areas or read publications authored by our team.</p>
                </div>
                <div class="flex gap-6">
                  <a href="/services/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                    Our Services →
                  </a>
                  <a href="/blog/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                    Publications →
                  </a>
                </div>
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else if (page.path === "contact") {
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between">
          ${navHtml}
          <main class="pt-20 flex-grow">
            <section class="bg-brand-navy text-white py-20 px-6 lg:px-12 relative overflow-hidden">
              <div class="max-w-4xl mx-auto text-center space-y-5">
                <div class="text-[11px] uppercase tracking-[0.4em] text-brand-gold font-semibold">RESEN LEGAL & CONSULTANCY</div>
                <h1 class="text-4xl md:text-6xl font-serif text-white">${headingText}</h1>
                <div class="w-16 h-0.5 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-white/80 max-w-2xl mx-auto font-light leading-relaxed">${page.description}</p>
                <div class="max-w-2xl mx-auto pt-2">
                  <p class="text-xs md:text-sm text-brand-gold/95 bg-white/5 border border-brand-gold/30 rounded-sm px-5 py-3.5 leading-relaxed">
                    We charge for legal consultations. The scope and fee are confirmed in advance before your appointment.
                  </p>
                </div>
              </div>
            </section>
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">Location</div>
                  <p class="text-brand-navy font-light">Türkiye</p>
                  <p class="text-xs text-brand-navy/55 mt-1 font-light">Accessible from the UK & abroad</p>
                </div>
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">Email Correspondence</div>
                  <p><a href="mailto:info@resenlegal.com" class="text-brand-navy hover:text-brand-gold">info@resenlegal.com</a></p>
                </div>
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">WhatsApp Direct</div>
                  <p><a href="https://wa.me/message/MB2KW3YUIOK5M1" target="_blank" rel="noopener noreferrer" class="text-brand-navy hover:text-brand-gold">@resenlegal</a></p>
                </div>
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else if (page.path === "glossary") {
      const escapeGlossaryHtml = (str: string) =>
        (str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      const coreCards = [
        { tr: "İzale-i Şuyu", en: "Dissolution of Joint Ownership (Partition Lawsuit)", href: "/service/real-estate-property-law/", label: "Real Estate & Property Law" },
        { tr: "Tahdit Kodu", en: "Restriction Code", href: "/service/citizenship-immigration-law/", label: "Citizenship & Immigration Law" },
        { tr: "Mavi Kart", en: "Blue Card (Law No. 5901)", href: "/service/citizenship-immigration-law/", label: "Citizenship & Immigration Law" },
        { tr: "Veraset İlamı", en: "Certificate of Inheritance", href: "/service/inheritance-private-client/", label: "Inheritance & Private Client" },
        { tr: "Tapu İncelemesi", en: "Title Deed Due Diligence", href: "/service/real-estate-property-law/", label: "Real Estate & Property Law" },
        { tr: "KVKK", en: "Turkish Personal Data Protection Law (KVKK)", href: "/service/data-protection-law/", label: "Data Protection & KVKK" }
      ];

      const previewRowsHtml = glossaryEntries
        .slice(0, 50)
        .map(
          (item) => `
            <tr class="border-b border-gray-200">
              <td class="py-3 pr-4 font-medium text-[#064e3b]">${escapeGlossaryHtml(item.tr)}</td>
              <td class="py-3 text-[#1B2220]">${escapeGlossaryHtml(item.en)}</td>
            </tr>`
        )
        .join("");

      bodySkeleton = `
        <div class="min-h-screen bg-[#fdfcfb] text-[#1B2220] font-sans antialiased">
          ${navHtml}
          <main class="pt-24">
            <section class="border-b border-[#e8e1d3] bg-[#faf8f4] py-14 px-6 lg:px-12">
              <div class="max-w-6xl mx-auto">
                <p class="text-[11px] uppercase tracking-[0.22em] text-[#8a6f30] font-medium mb-3">RESEN LEGAL REFERENCE</p>
                <h1 class="text-4xl md:text-5xl font-serif font-medium text-[#064e3b] mb-4">Turkish–English Legal Glossary</h1>
                <p class="text-base text-[#1B2220]/85 max-w-2xl leading-relaxed">${escapeGlossaryHtml(page.description)}</p>
              </div>
            </section>
            <section class="max-w-6xl mx-auto px-6 lg:px-12 py-12">
              <h2 class="text-2xl font-serif font-medium text-[#064e3b] mb-6">Featured 6 Core Terms</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                ${coreCards
                  .map(
                    (c) => `
                  <div class="bg-white border border-[#e8e1d3] rounded-sm p-5">
                    <h3 class="font-serif font-medium text-[#064e3b]">${escapeGlossaryHtml(c.tr)}</h3>
                    <p class="text-sm text-[#1B2220]/85 mt-1">${escapeGlossaryHtml(c.en)}</p>
                    <a href="${c.href}" class="inline-block mt-3 text-xs font-medium text-[#8a6f30]">${escapeGlossaryHtml(c.label)}</a>
                  </div>`
                  )
                  .join("")}
              </div>
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-[#e8e1d3]">
                    <th class="py-3 pr-4 text-xs uppercase tracking-wider text-[#8a6f30]">Türkçe Terim</th>
                    <th class="py-3 text-xs uppercase tracking-wider text-[#8a6f30]">English Legal Equivalent</th>
                  </tr>
                </thead>
                <tbody>${previewRowsHtml}</tbody>
              </table>
              <div class="mt-10 pt-6 border-t border-[#e8e1d3]">
                <p class="text-sm text-[#1B2220]/80">Provided for general informational purposes only. <a href="/contact/" class="text-[#064e3b] underline">Contact Us</a> for tailored legal advice.</p>
              </div>
            </section>
          </main>
          ${footerHtml}
        </div>
      `;
    } else {
      // Fallback for private or utility static pages (e.g. resen-gate)
      bodySkeleton = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased">
          ${navHtml}
          <main class="pt-24">
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">
                  EXCELLENCE & INTEGRITY
                </div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">
                  ${headingText}
                </h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
              </div>
            </div>
            <div class="max-w-4xl mx-auto px-6 py-16 text-center">
              <p class="text-xl text-gray-600 font-light leading-relaxed mb-8">
                ${page.description}
              </p>
            </div>
          </main>
          ${footerHtml}
        </div>
      `;
    }
    html = html.replace('<div id="root"></div>', `<div id="root">${bodySkeleton}</div>`);

    // Write out to dist/:path/index.html
    const pageDir = path.join(distPath, page.path);
    if (!fs.existsSync(pageDir)) {
      fs.mkdirSync(pageDir, { recursive: true });
    }
    const pageIndexFile = path.join(pageDir, "index.html");
    fs.writeFileSync(pageIndexFile, html, "utf-8");

    // Build-time verification for /blog/ static archive indexability
    if (page.path === "blog") {
      const blogDistContent = fs.readFileSync(pageIndexFile, "utf-8");
      const blogLinkRegex = /href="\/blog\/([a-zA-Z0-9_-]+)\/"/g;
      const matchedSlugs = new Set<string>();
      let match;
      while ((match = blogLinkRegex.exec(blogDistContent)) !== null) {
        matchedSlugs.add(match[1]);
      }

      console.log("\n==================================================");
      console.log("🔍 Blog Prerender Indexability Verification");
      console.log("==================================================");
      console.log(`• Published posts eligible for prerender:    ${publishedPosts.length}`);
      console.log(`• Blog detail pages successfully written:     ${successfullyGeneratedBlogPosts.length}`);
      console.log(`• Unique static blog links on /blog/ page:    ${matchedSlugs.size}`);

      const missingDetailFiles: string[] = [];
      matchedSlugs.forEach((slug) => {
        const detailFilePath = path.join(distPath, "blog", slug, "index.html");
        if (!fs.existsSync(detailFilePath)) {
          missingDetailFiles.push(slug);
        }
      });

      if (matchedSlugs.size !== successfullyGeneratedBlogPosts.length) {
        const diffMsg = `Mismatch detected: Expected ${successfullyGeneratedBlogPosts.length} static blog links in dist/blog/index.html, but found ${matchedSlugs.size}.`;
        console.error(`❌ Build Verification Error: ${diffMsg}`);
        throw new Error(diffMsg);
      }

      if (missingDetailFiles.length > 0) {
        const missingMsg = `Missing detail HTML files for linked slugs: ${missingDetailFiles.join(", ")}`;
        console.error(`❌ Build Verification Error: ${missingMsg}`);
        throw new Error(missingMsg);
      }

      console.log("✓ Verification Passed: All published posts have crawlable static links on /blog/ and valid detail files.");
      console.log("==================================================\n");
    }
  }

  // Prerender 6 Turkish static pages (/tr/about, /tr/team, /tr/services, /tr/blog, /tr/contact, /tr/glossary)
  console.log("Prerendering Turkish static pages (/tr/about, /tr/team, /tr/services, /tr/blog, /tr/contact, /tr/glossary)...");
  const escapeStaticHtml = (str: string) =>
    (str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const turkishStaticPages = [
    {
      path: "about",
      title: "Hakkımızda | Resen Hukuk & Danışmanlık",
      description: "Türkiye'de ve yurt dışında yaşayan müvekkiller için miras, gayrimenkul, tapu, Mavi Kart ve yabancı boşanma tanıma/tenfiz süreçlerinde Türk hukuku temsili.",
      keywords: "Türk avukat, miras hukuku, gayrimenkul davaları, tapu işlemleri, Mavi Kart hukuk, yabancı boşanma tanıma tenfiz, Resen Hukuk",
      enCanonical: "https://resenlegal.com/about/",
      canonical: "https://resenlegal.com/tr/about/",
    },
    {
      path: "team",
      title: "Ekibimiz | Resen Hukuk & Danışmanlık",
      description: "Resen Hukuk & Danışmanlık'ın uzman avukat ve danışman ekibiyle tanışın. Şirketler hukuku, yabancılar hukuku, gayrimenkul ve miras alanında uluslararası temsil.",
      keywords: "hukuk ekibi, uzman avukatlar, yabancılar hukuku avukatı, şirketler hukuku avukatı Türkiye, Resen Hukuk ekibi",
      enCanonical: "https://resenlegal.com/team/",
      canonical: "https://resenlegal.com/tr/team/",
    },
    {
      path: "services",
      title: "Hizmetlerimiz | Resen Hukuk & Danışmanlık",
      description: "Göçmenlik hukuku, şirketler hukuku, gayrimenkul, miras, aile hukuku ve KVKK/GDPR uyumu dahil uzman hukuki danışmanlık hizmetlerimizi inceleyin.",
      keywords: "hukuki danışmanlık, göçmenlik hukuku, şirketler hukuku, KVKK uyumu, GDPR uyumu, gayrimenkul hukuku Türkiye",
      enCanonical: "https://resenlegal.com/services/",
      canonical: "https://resenlegal.com/tr/services/",
    },
    {
      path: "blog",
      title: "Hukuk Blogu & Yayınlar | Resen Hukuk & Danışmanlık",
      description: "Resen Hukuk & Danışmanlık uzmanlarından güncel hukuki değerlendirmeler, mevzuat analizleri ve profesyonel makaleler.",
      keywords: "hukuk blogu, mevzuat güncellemeleri, hukuki değerlendirmeler, göçmenlik hukuku, şirketler hukuku makaleleri, KVKK rehberi",
      enCanonical: "https://resenlegal.com/blog/",
      canonical: "https://resenlegal.com/tr/blog/",
    },
    {
      path: "contact",
      title: "İletişim | Resen Hukuk & Danışmanlık",
      description: "Türkiye merkezli Resen Hukuk & Danışmanlık ile iletişime geçin. İngiltere ve yurt dışından erişilebilir Türk hukuku danışmanlığı; kapsam ve ücret randevu öncesinde teyit edilir.",
      keywords: "Resen Hukuk iletişim, hukuki danışmanlık randevu, Türkiye avukat, yurt dışı müvekkil Türk hukuku, yabancılar hukuku danışmanlık",
      enCanonical: "https://resenlegal.com/contact/",
      canonical: "https://resenlegal.com/tr/contact/",
    },
    {
      path: "glossary",
      title: "Türkçe–İngilizce Hukuk Sözlüğü | Resen Hukuk & Danışmanlık",
      description: `Türk hukuk terminolojisindeki ${glossaryEntries.length.toLocaleString("tr-TR")} terimin İngilizce karşılıklarını anında arayın. Gayrimenkul, vatandaşlık, miras, ticaret ve KVKK hukuku terimleri.`,
      keywords: "Türkçe İngilizce hukuk sözlüğü, hukuk terimleri sözlüğü, İzale-i Şuyu İngilizce, Tahdit Kodu, Mavi Kart, Veraset İlamı, Tapu İncelemesi, KVKK",
      enCanonical: "https://resenlegal.com/glossary/",
      canonical: "https://resenlegal.com/tr/glossary/",
    },
  ];

  for (const trPage of turkishStaticPages) {
    let html = htmlTemplate;
    html = html.replace('<html lang="en">', '<html lang="tr">');
    html = html.replace(/<title data-static="true">.*?<\/title>/, `<title>${trPage.title}</title>`);
    html = html.replace(/<meta data-static="true" name="title" content="[^"]*"\s*\/?>/, `<meta name="title" content="${trPage.title.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${trPage.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${trPage.keywords.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="website" />`);
    html = html.replace(/<meta data-static="true" property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="tr_TR" />`);
    html = html.replace(/<meta data-static="true" property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${trPage.title.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${trPage.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${trPage.canonical}" />`);
    html = html.replace(/<meta data-static="true" property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${OFFICIAL_R_OG_IMAGE}" />`);
    html = html.replace(/<meta data-static="true" property="og:image:type" content="[^"]*"\s*\/?>/, `<meta property="og:image:type" content="image/png" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${trPage.title.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${trPage.description.replace(/"/g, '&quot;')}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:url" content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${trPage.canonical}" />`);
    html = html.replace(/<meta data-static="true" (?:property|name)="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${OFFICIAL_R_OG_IMAGE}" />`);

    html = injectCanonicalBlock(
      html,
      buildCanonicalAndHreflang(trPage.canonical, trPage.enCanonical, trPage.canonical)
    );

    let trStructuredData: any = null;
    if (trPage.path === "about") {
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "name": trPage.title,
        "url": trPage.canonical,
        "inLanguage": "tr",
        "description": trPage.description,
        "isPartOf": { "@type": "WebSite", "name": "Resen Hukuk & Danışmanlık", "url": "https://resenlegal.com/tr/" }
      };
    } else if (trPage.path === "services") {
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": trPage.title,
        "url": trPage.canonical,
        "inLanguage": "tr",
        "description": trPage.description,
        "mainEntity": {
          "@type": "ItemList",
          "name": "Hukuki Hizmetlerimiz",
          "itemListElement": mergedServices.map((s: any, idx: number) => ({
            "@type": "ListItem",
            "position": idx + 1,
            "url": `https://resenlegal.com/tr/service/${(s.id || "").toString().trim().toLowerCase()}/`,
            "name": getServerTranslation(s.title, "tr")
          }))
        }
      };
    } else if (trPage.path === "team") {
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "name": trPage.title,
        "url": trPage.canonical,
        "inLanguage": "tr",
        "description": trPage.description
      };
    } else if (trPage.path === "blog") {
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": trPage.title,
        "url": trPage.canonical,
        "inLanguage": "tr",
        "description": trPage.description,
        "publisher": {
          "@type": "Organization",
          "name": "Resen Hukuk & Danışmanlık",
          "logo": { "@type": "ImageObject", "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png" }
        }
      };
    } else if (trPage.path === "contact") {
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "name": trPage.title,
        "url": trPage.canonical,
        "inLanguage": "tr",
        "description": trPage.description,
        "isPartOf": { "@type": "WebSite", "name": "Resen Hukuk & Danışmanlık", "url": "https://resenlegal.com/tr/" }
      };
    } else if (trPage.path === "glossary") {
      const trCoreTerms = [
        { tr: "İzale-i Şuyu", en: "Dissolution of Joint Ownership (Partition Lawsuit)" },
        { tr: "Tahdit Kodu", en: "Restriction Code" },
        { tr: "Mavi Kart", en: "Blue Card (Law No. 5901)" },
        { tr: "Veraset İlamı", en: "Certificate of Inheritance" },
        { tr: "Tapu İncelemesi", en: "Title Deed Due Diligence" },
        { tr: "KVKK", en: "Turkish Personal Data Protection Law (KVKK)" }
      ];
      trStructuredData = {
        "@context": "https://schema.org",
        "@type": "DefinedTermSet",
        "name": trPage.title,
        "description": trPage.description,
        "url": trPage.canonical,
        "inLanguage": ["tr", "en"],
        "publisher": { "@type": "Organization", "name": "Resen Hukuk & Danışmanlık", "url": "https://resenlegal.com/tr/" },
        "hasDefinedTerm": [...trCoreTerms, ...glossaryEntries.slice(5, 30)].map((item) => ({
          "@type": "DefinedTerm",
          "name": item.tr,
          "alternateName": item.en,
          "inDefinedTermSet": trPage.canonical
        }))
      };
    }

    if (trStructuredData) {
      html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(trStructuredData)}</script>\n</head>`);
    }

    const trHeading = trPage.title.split(" | ")[0];
    let trBody = "";

    if (trPage.path === "blog") {
      const trOrderedBlogPosts = [...successfullyGeneratedBlogPosts].sort((a, b) => {
        const aIsTr = (a.language || "").toLowerCase().startsWith("tr") ? 0 : 1;
        const bIsTr = (b.language || "").toLowerCase().startsWith("tr") ? 0 : 1;
        if (aIsTr !== bIsTr) return aIsTr - bIsTr;
        return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
      });

      trBody = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
          ${navHtmlTr}
          <main class="pt-24 flex-grow">
            <div class="relative h-[35vh] min-h-[280px] w-full bg-brand-navy flex items-center justify-center overflow-hidden">
              <div class="relative z-10 text-center px-6">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold mb-4 font-bold">HUKUKİ DEĞERLENDİRMELER VE YAYINLAR</div>
                <h1 class="text-4xl md:text-6xl font-serif text-white mb-4">${trHeading}</h1>
                <div class="w-24 h-1 bg-brand-gold mx-auto mb-4"></div>
                <p class="text-sm md:text-base text-brand-offwhite/80 max-w-2xl mx-auto font-light leading-relaxed">${trPage.description}</p>
              </div>
            </div>
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="flex items-center justify-between mb-10 pb-4 border-b border-brand-navy/10">
                <div>
                  <div class="text-[10px] uppercase tracking-[0.25em] text-brand-gold font-bold mb-1">YAYIN ARŞİVİ</div>
                  <h2 class="text-2xl sm:text-3xl font-serif text-brand-navy font-bold">Tüm Hukuki Makaleler</h2>
                </div>
                <div class="text-xs uppercase tracking-wider font-semibold text-gray-500">${trOrderedBlogPosts.length} Yayınlanmış Makale</div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${trOrderedBlogPosts.map((p: any) => {
                  const pSlug = getPostSlug(p);
                  const pTitle = getServerTranslation(p.title, "tr", p.language);
                  const pCat = getPrerenderCategory(p.category, "tr");
                  const pExcerpt = getServerTranslation(p.excerpt, "tr", p.language) || "";
                  const pDate = p.date || "";
                  return `
                    <article class="p-6 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                      <div>
                        <div class="flex items-center justify-between gap-2 mb-3">
                          <span class="text-brand-gold text-[10px] uppercase tracking-wider font-bold">${pCat}</span>
                          <time class="text-gray-400 text-xs">${formatDateNumeric(pDate)}</time>
                        </div>
                        <h3 class="text-xl font-serif text-brand-navy mb-3 leading-snug">
                          <a href="/blog/${pSlug}/" class="text-brand-navy hover:text-brand-gold transition-colors">${pTitle}</a>
                        </h3>
                        <p class="text-gray-500 font-light text-xs line-clamp-3 mb-6">${pExcerpt}</p>
                      </div>
                      <a href="/blog/${pSlug}/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">
                        Makaleyi Oku →
                      </a>
                    </article>
                  `;
                }).join("")}
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    } else if (trPage.path === "services") {
      trBody = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
          ${navHtmlTr}
          <main class="pt-24 flex-grow">
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">ÇALIŞMA ALANLARI VE DANIŞMANLIK</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${trHeading}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${trPage.description}</p>
              </div>
            </div>
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${mergedServices.map((s: any) => {
                  const sId = (s.id || "").toString().trim().toLowerCase();
                  const sTitle = getServerTranslation(s.title, "tr");
                  const sDesc = getServerTranslation(s.description, "tr");
                  const sBullets = s.bullets?.tr || [];
                  return `
                    <div class="p-8 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                      <div>
                        <div class="text-brand-gold text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Çalışma Alanı</div>
                        <h2 class="text-2xl font-serif text-brand-navy mb-4">
                          <a href="/tr/service/${sId}/" class="text-brand-navy hover:text-brand-gold transition-colors">${sTitle}</a>
                        </h2>
                        <p class="text-gray-600 font-light text-sm leading-relaxed mb-6">${sDesc}</p>
                        ${sBullets.length > 0 ? `
                          <ul class="space-y-2 mb-6 text-xs text-gray-500">
                            ${sBullets.slice(0, 3).map((b: string) => `<li class="flex items-center gap-2"><span class="text-brand-gold">✓</span> <span>${b}</span></li>`).join("")}
                          </ul>
                        ` : ""}
                      </div>
                      <a href="/tr/service/${sId}/" class="text-xs uppercase tracking-widest font-black text-[#8a6f30] hover:text-brand-navy transition-colors">
                        Detayları İncele<span class="sr-only"> — ${sTitle}</span> →
                      </a>
                    </div>
                  `;
                }).join("")}
              </div>
            </section>
            <section class="py-16 bg-brand-offwhite border-t border-brand-navy/10">
              <div class="max-w-4xl mx-auto px-6 text-center">
                <h3 class="text-3xl font-serif text-brand-navy mb-4">Özel Hukuki Danışmanlık mı Arıyorsunuz?</h3>
                <p class="text-gray-600 font-light leading-relaxed mb-8">
                  Türkiye'de ve yurt dışından erişilebilir Türk hukuku danışmanlığı için uzman avukatlarımızla gizlilik esaslı ön değerlendirme planlayabilirsiniz.
                </p>
                <a href="/tr/contact/" class="inline-block px-8 py-4 bg-brand-navy text-white text-xs uppercase tracking-widest font-bold rounded-sm hover:bg-brand-gold hover:text-brand-navy transition-all">
                  Danışmanlık Randevusu Talep Et
                </a>
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    } else if (trPage.path === "about") {
      trBody = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
          ${navHtmlTr}
          <main class="pt-24 flex-grow">
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">RESEN HUKUK HAKKINDA</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${trHeading}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${trPage.description}</p>
              </div>
            </div>
            <section class="max-w-5xl mx-auto px-6 lg:px-12 py-16">
              <div class="space-y-12">
                <div>
                  <div class="text-xs uppercase tracking-[0.25em] font-bold text-brand-gold mb-3">TÜRK HUKUKU · YURT DIŞI MÜVEKKİL HİZMETLERİ</div>
                  <h2 class="text-3xl md:text-4xl font-serif text-brand-navy mb-6">Türkiye'de Yerel Uzmanlık, Yurt Dışından Doğrudan Erişim</h2>
                  <p class="text-lg text-gray-700 font-light leading-relaxed mb-6">
                    Resen Hukuk & Danışmanlık, Türk hukuku kapsamındaki tüm dava ve danışmanlık süreçlerinde müvekkillerini temsil eder. Başta İngiltere olmak üzere Birleşik Krallık genelinde ve yurt dışında yerleşik bireylere, ailelere ve şirketlere hizmet veriyoruz.
                  </p>
                  <p class="text-gray-600 font-light leading-relaxed">
                    Veraset ve miras intikali, ortaklığın giderilmesi (izale-i şuyu), tapu ve gayrimenkul uyuşmazlıkları, Mavi Kart hakları ile yabancı boşanma kararlarının Türkiye'de tanınması ve tenfizi süreçlerini baştan sona yürütüyoruz.
                  </p>
                </div>
                <div class="pt-8 border-t border-brand-navy/10 flex flex-wrap items-center justify-between gap-6">
                  <div class="flex flex-wrap gap-6">
                    <a href="/tr/services/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">Çalışma Alanlarımız →</a>
                    <a href="/tr/team/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">Ekibimizle Tanışın →</a>
                    <a href="/tr/blog/" class="text-xs uppercase tracking-widest font-black text-brand-gold hover:text-brand-navy transition-colors">Hukuk Blogu →</a>
                  </div>
                  <a href="/tr/contact/" class="px-6 py-3 bg-brand-navy text-white text-xs uppercase tracking-widest font-bold rounded-sm hover:bg-brand-navy/90 transition-all">İletişime Geçin</a>
                </div>
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    } else if (trPage.path === "team") {
      trBody = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
          ${navHtmlTr}
          <main class="pt-24 flex-grow">
            <div class="pt-16 pb-12 px-6 lg:px-12 text-center bg-bg-deep border-b border-brand-navy/5">
              <div class="max-w-4xl mx-auto space-y-4">
                <div class="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">AVUKATLAR VE DANIŞMANLAR</div>
                <h1 class="text-4xl md:text-6xl font-serif text-brand-navy">${trHeading}</h1>
                <div class="w-16 h-1 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">${trPage.description}</p>
              </div>
            </div>
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${mergedTeam.map((member: any) => {
                  const memberName = member.name;
                  const memberRole = getServerTranslation(member.role, "tr");
                  const memberBio = getServerTranslation(member.bio, "tr");
                  return `
                    <div class="p-8 bg-white border border-brand-navy/5 rounded-sm shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
                      <div>
                        <div class="aspect-square bg-gray-100 rounded-sm mb-6 overflow-hidden">
                          <img src="${member.image}" alt="${memberName}" class="w-full h-full object-cover object-top" />
                        </div>
                        <div class="text-brand-gold text-[10px] uppercase tracking-wider font-bold mb-1">${memberRole}</div>
                        <h2 class="text-2xl font-serif text-brand-navy mb-3">${memberName}</h2>
                        <p class="text-gray-600 font-light text-xs leading-relaxed mb-4">${memberBio}</p>
                        ${member.email ? `<p class="text-xs text-brand-gold font-medium mb-4"><a href="mailto:${member.email}" class="hover:underline">${member.email}</a></p>` : ""}
                      </div>
                      <a href="/tr/contact/" class="text-xs uppercase tracking-widest font-black text-brand-navy hover:text-brand-gold transition-colors">
                        Danışmanlık Talep Et →
                      </a>
                    </div>
                  `;
                }).join("")}
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    } else if (trPage.path === "contact") {
      trBody = `
        <div class="min-h-screen bg-bg-deep font-sans antialiased flex flex-col justify-between" lang="tr">
          ${navHtmlTr}
          <main class="pt-20 flex-grow">
            <section class="bg-brand-navy text-white py-20 px-6 lg:px-12 relative overflow-hidden">
              <div class="max-w-4xl mx-auto text-center space-y-5">
                <div class="text-[11px] uppercase tracking-[0.4em] text-brand-gold font-semibold">RESEN HUKUK & DANIŞMANLIK</div>
                <h1 class="text-4xl md:text-6xl font-serif text-white">${trHeading}</h1>
                <div class="w-16 h-0.5 bg-brand-gold mx-auto"></div>
                <p class="text-sm md:text-base text-white/80 max-w-2xl mx-auto font-light leading-relaxed">${trPage.description}</p>
                <div class="max-w-2xl mx-auto pt-2">
                  <p class="text-xs md:text-sm text-brand-gold/95 bg-white/5 border border-brand-gold/30 rounded-sm px-5 py-3.5 leading-relaxed">
                    Hukuki danışmanlık görüşmelerimiz ücretlidir. Görüşme kapsamı ve ücreti randevu öncesinde karşılıklı olarak netleştirilir.
                  </p>
                </div>
              </div>
            </section>
            <section class="max-w-7xl mx-auto px-6 lg:px-12 py-16">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">Konum</div>
                  <p class="text-brand-navy font-light">Türkiye</p>
                  <p class="text-xs text-brand-navy/55 mt-1 font-light">İngiltere ve yurt dışından erişilebilir</p>
                </div>
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">E-posta</div>
                  <p><a href="mailto:info@resenlegal.com" class="text-brand-navy hover:text-brand-gold">info@resenlegal.com</a></p>
                </div>
                <div class="p-6 bg-white border border-brand-navy/10 rounded-sm">
                  <div class="text-xs uppercase tracking-widest text-brand-gold font-bold mb-2">WhatsApp</div>
                  <p><a href="https://wa.me/message/MB2KW3YUIOK5M1" target="_blank" rel="noopener noreferrer" class="text-brand-navy hover:text-brand-gold">@resenlegal</a></p>
                </div>
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    } else if (trPage.path === "glossary") {
      const trCoreCards = [
        { tr: "İzale-i Şuyu", en: "Dissolution of Joint Ownership (Partition Lawsuit)", href: "/tr/service/real-estate-property-law/", label: "Gayrimenkul ve Mülkiyet Hukuku" },
        { tr: "Tahdit Kodu", en: "Restriction Code", href: "/tr/service/citizenship-immigration-law/", label: "Vatandaşlık ve Yabancılar Hukuku" },
        { tr: "Mavi Kart", en: "Blue Card (Law No. 5901)", href: "/tr/service/citizenship-immigration-law/", label: "Vatandaşlık ve Yabancılar Hukuku" },
        { tr: "Veraset İlamı", en: "Certificate of Inheritance", href: "/tr/service/inheritance-private-client/", label: "Miras ve Özel Müvekkil Hukuku" },
        { tr: "Tapu İncelemesi", en: "Title Deed Due Diligence", href: "/tr/service/real-estate-property-law/", label: "Gayrimenkul ve Mülkiyet Hukuku" },
        { tr: "KVKK", en: "Turkish Personal Data Protection Law (KVKK)", href: "/tr/service/data-protection-law/", label: "Kişisel Verilerin Korunması (KVKK)" }
      ];
      const trPreviewRowsHtml = glossaryEntries
        .slice(0, 50)
        .map(
          (item) => `
            <tr class="border-b border-gray-200">
              <td class="py-3 pr-4 font-medium text-[#064e3b]">${escapeStaticHtml(item.tr)}</td>
              <td class="py-3 text-[#1B2220]">${escapeStaticHtml(item.en)}</td>
            </tr>`
        )
        .join("");

      trBody = `
        <div class="min-h-screen bg-[#fdfcfb] text-[#1B2220] font-sans antialiased" lang="tr">
          ${navHtmlTr}
          <main class="pt-24">
            <section class="border-b border-[#e8e1d3] bg-[#faf8f4] py-14 px-6 lg:px-12">
              <div class="max-w-6xl mx-auto">
                <p class="text-[11px] uppercase tracking-[0.22em] text-[#8a6f30] font-medium mb-3">RESEN HUKUK REFERANS KAYNAĞI</p>
                <h1 class="text-4xl md:text-5xl font-serif font-medium text-[#064e3b] mb-4">Türkçe–İngilizce Hukuk Sözlüğü</h1>
                <p class="text-base text-[#1B2220]/85 max-w-2xl leading-relaxed">${escapeStaticHtml(trPage.description)}</p>
              </div>
            </section>
            <section class="max-w-6xl mx-auto px-6 lg:px-12 py-12">
              <h2 class="text-2xl font-serif font-medium text-[#064e3b] mb-6">Öne Çıkan 6 Hukuki Terim</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                ${trCoreCards
                  .map(
                    (c) => `
                  <div class="bg-white border border-[#e8e1d3] rounded-sm p-5">
                    <h3 class="font-serif font-medium text-[#064e3b]">${escapeStaticHtml(c.tr)}</h3>
                    <p class="text-sm text-[#1B2220]/85 mt-1">${escapeStaticHtml(c.en)}</p>
                    <a href="${c.href}" class="inline-block mt-3 text-xs font-medium text-[#8a6f30]">${escapeStaticHtml(c.label)}</a>
                  </div>`
                  )
                  .join("")}
              </div>
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-[#e8e1d3]">
                    <th class="py-3 pr-4 text-xs uppercase tracking-wider text-[#8a6f30]">Türkçe Terim</th>
                    <th class="py-3 text-xs uppercase tracking-wider text-[#8a6f30]">English Legal Equivalent</th>
                  </tr>
                </thead>
                <tbody>${trPreviewRowsHtml}</tbody>
              </table>
              <div class="mt-10 pt-6 border-t border-[#e8e1d3]">
                <p class="text-sm text-[#1B2220]/80">Yalnızca genel bilgilendirme amaçlıdır. Somut hukuki değerlendirme için <a href="/tr/contact/" class="text-[#064e3b] underline">İletişime Geçin</a>.</p>
              </div>
            </section>
          </main>
          ${footerHtmlTr}
        </div>
      `;
    }

    html = html.replace('<div id="root"></div>', `<div id="root">${trBody}</div>`);
    const trPageDir = path.join(distPath, "tr", trPage.path);
    if (!fs.existsSync(trPageDir)) {
      fs.mkdirSync(trPageDir, { recursive: true });
    }
    fs.writeFileSync(path.join(trPageDir, "index.html"), html, "utf-8");
  }
  console.log("Successfully generated all 16 Turkish (/tr/) static & service pages.");

  // Generate sitemap.xml
  console.log("Generating sitemap.xml at build-time...");
  const staticUrls = [
    "https://resenlegal.com/",
    "https://resenlegal.com/about/",
    "https://resenlegal.com/services/",
    "https://resenlegal.com/team/",
    "https://resenlegal.com/blog/",
    "https://resenlegal.com/glossary/",
    "https://resenlegal.com/contact/",
    "https://resenlegal.com/tr/",
    "https://resenlegal.com/tr/about/",
    "https://resenlegal.com/tr/services/",
    "https://resenlegal.com/tr/team/",
    "https://resenlegal.com/tr/blog/",
    "https://resenlegal.com/tr/glossary/",
    "https://resenlegal.com/tr/contact/"
  ];

  const serviceUrls = [
    "https://resenlegal.com/service/commercial-corporate-law/",
    "https://resenlegal.com/service/citizenship-immigration-law/",
    "https://resenlegal.com/service/real-estate-property-law/",
    "https://resenlegal.com/service/global-mobility-visa/",
    "https://resenlegal.com/service/inheritance-private-client/",
    "https://resenlegal.com/service/family-matrimonial-law/",
    "https://resenlegal.com/service/data-protection-law/",
    "https://resenlegal.com/service/human-rights-administrative/",
    "https://resenlegal.com/service/labor-employment-law/",
    "https://resenlegal.com/tr/service/commercial-corporate-law/",
    "https://resenlegal.com/tr/service/citizenship-immigration-law/",
    "https://resenlegal.com/tr/service/real-estate-property-law/",
    "https://resenlegal.com/tr/service/global-mobility-visa/",
    "https://resenlegal.com/tr/service/inheritance-private-client/",
    "https://resenlegal.com/tr/service/family-matrimonial-law/",
    "https://resenlegal.com/tr/service/data-protection-law/",
    "https://resenlegal.com/tr/service/human-rights-administrative/",
    "https://resenlegal.com/tr/service/labor-employment-law/"
  ];

  const today = "2026-06-16";

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // 1. Static URLs (Homepage priority is 1.0, others 0.8)
  staticUrls.forEach((url) => {
    const priority = (url === "https://resenlegal.com/" || url === "https://resenlegal.com/tr/") ? "1.0" : "0.8";
    const freq = (
      url === "https://resenlegal.com/" ||
      url === "https://resenlegal.com/tr/" ||
      url === "https://resenlegal.com/blog/" ||
      url === "https://resenlegal.com/tr/blog/"
    ) ? "weekly" : "monthly";
    xml += `  <url>\n`;
    xml += `    <loc>${url}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${freq}</changefreq>\n`;
    xml += `    <priority>${priority}</priority>\n`;
    xml += `  </url>\n`;
  });

  // 2. Services URLs (Priority 0.8)
  serviceUrls.forEach((url) => {
    xml += `  <url>\n`;
    xml += `    <loc>${url}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>monthly</changefreq>\n`;
    xml += `    <priority>0.8</priority>\n`;
    xml += `  </url>\n`;
  });

  // 3. Blog posts URLs (Priority 0.8)
  const verifiedSlugs = [
    "turkiyede-ikamet-izni-uzatma-basvurusu-nasil-yapilir",
    "turkiyede-sinir-disi-karari-ve-idari-gozetim-sureci",
    "how-to-obtain-a-turkish-visa",
    "babasi-turk-olan-kisinin-18-yasindan-sonra-turk-vatandasliginin-tescili",
    "turkish-citizenship-by-investment-legal-guide",
    "turkiyede-insani-ikamet-izni-nasil-alinir",
    "kira-tespit-davasi-belirsiz-alacak-davasi-olarak-acilabilir-mi",
    "ingilterede-alinan-bosanma-kararlarinin-turkiyede-gecerliligi",
    "turkiyede-ikamet-izni-turleri-kritik-farklar-ve-basvuru-rehberi",
    "corporate-governance-in-the-digital-age",
    "turkiyede-calisma-izni-basvurusu-nasil-yapilir",
    "yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi",
    "turkiyede-ogrenci-ikamet-izni-basvuru-sureci",
    "portekiz-d7-vizesi-pasif-gelir-ve-emekli-oturum-rehberi",
    "portekiz-d8-vizesi-dijital-gocebe-ve-uzaktan-calisma-rehberi",
    "portekiz-d2-vizesi-girisimci-oturum-basvurusu-rehberi",
    "foreign-investors-guide-company-formation-investment-incentives-turkiye",
    "ingilterede-sirket-kurulusu",
    "turk-vatandaslari-ingilterede-ev-alabilir-mi-vergi-ve-surec-rehberi"
  ];

  const allActiveSlugsSet = new Set<string>(verifiedSlugs);
  publishedPosts.forEach((post) => {
    const slug = getPostSlug(post);
    if (slug && slug !== "[slug]") {
      allActiveSlugsSet.add(slug);
    }
  });

  const processedSlugs = new Set<string>();

  allActiveSlugsSet.forEach((slug) => {
    const locUrl = `https://resenlegal.com/blog/${slug}/`;
    if (processedSlugs.has(locUrl)) return;
    processedSlugs.add(locUrl);

    const post = publishedPosts.find((p) => getPostSlug(p) === slug);
    let lastmod = today;
    if (post) {
      const lastmodField = post.updatedAt || post.date;
      lastmod = formatSitemapDate(lastmodField);
    } else if (slug === "corporate-governance-in-the-digital-age") {
      lastmod = "2024-05-12";
    }

    xml += `  <url>\n`;
    xml += `    <loc>${locUrl}</loc>\n`;
    xml += `    <lastmod>${lastmod}</lastmod>\n`;
    xml += `    <changefreq>weekly</changefreq>\n`;
    xml += `    <priority>0.8</priority>\n`;
    xml += `  </url>\n`;
  });

  xml += `</urlset>\n`;

  fs.writeFileSync(path.join(distPath, "sitemap.xml"), xml, "utf-8");
  try {
    fs.writeFileSync(path.join(process.cwd(), "public", "sitemap.xml"), xml, "utf-8");
  } catch (e) {
    // Non-critical if public is read-only
  }
  console.log("Sitemap.xml generated successfully in dist/ and public/ directories.");

  // Generate dist/llms.txt for AI search engines (ChatGPT, Perplexity, Gemini, Bing Copilot)
  console.log("Generating llms.txt at build-time...");
  const cleanMdText = (val: string): string =>
    (val || "")
      .replace(/\s+/g, " ")
      .replace(/\[/g, "(")
      .replace(/\]/g, ")")
      .trim();

  const seenLlmsServiceIds = new Set<string>();
  const llmsServiceLines: string[] = [];
  const llmsTrServiceLines: string[] = [];
  for (const s of mergedServices) {
    const sId = (s.id || "").toString().trim().toLowerCase();
    if (!sId || seenLlmsServiceIds.has(sId)) continue;
    seenLlmsServiceIds.add(sId);
    const sTitle = cleanMdText(getServerTranslation(s.title, "en")) || sId;
    const sTitleTr = cleanMdText(getServerTranslation(s.title, "tr")) || sTitle;
    llmsServiceLines.push(`- [${sTitle}](https://resenlegal.com/service/${sId}/)`);
    llmsTrServiceLines.push(`- [${sTitleTr}](https://resenlegal.com/tr/service/${sId}/)`);
  }

  const seenLlmsPostSlugs = new Set<string>();
  const englishGuideLines: string[] = [];
  const turkishGuideLines: string[] = [];

  for (const post of publishedPosts) {
    const slug = getPostSlug(post);
    if (!slug || slug === "[slug]" || seenLlmsPostSlugs.has(slug)) continue;
    seenLlmsPostSlugs.add(slug);

    const rawLang = typeof post.language === "string" ? post.language.trim().toLowerCase() : "";
    const isEnglish =
      rawLang === "en" ||
      rawLang.startsWith("en-") ||
      (!rawLang && Boolean(post.title && typeof post.title === "object" && post.title.en && !post.title.tr));
    const postLang = isEnglish ? "en" : "tr";
    const postTitle = cleanMdText(getServerTranslation(post.title, postLang, post.language)) || slug;
    const entry = `- [${postTitle}](https://resenlegal.com/blog/${slug}/)`;

    if (postLang === "en") {
      englishGuideLines.push(entry);
    } else {
      turkishGuideLines.push(entry);
    }
  }

  const llmsLines: string[] = [
    "# Resen Legal & Consultancy",
    "",
    "> Based in Türkiye, advising and representing UK and overseas clients on Turkish law: inheritance & estate proceedings, real estate & Title Deed Due Diligence, Dissolution of Joint Ownership (İzale-i Şuyu), UK divorce recognition & enforcement, Blue Card (Mavi Kart, Law No. 5901), Turkish citizenship, residence permits, corporate law, and KVKK.",
    "> Legal consultations are subject to a fee, confirmed in advance before scheduling. Content on this site is for general informational purposes only and does not constitute legal advice.",
    "",
    "## Main Pages",
    "- [Home](https://resenlegal.com/)",
    "- [About](https://resenlegal.com/about/)",
    "- [Services](https://resenlegal.com/services/)",
    "- [Team](https://resenlegal.com/team/)",
    "- [Blog](https://resenlegal.com/blog/)",
    "- [Turkish–English Legal Glossary](https://resenlegal.com/glossary/)",
    "- [Contact](https://resenlegal.com/contact/)",
    "",
    "## Legal Services",
    ...llmsServiceLines,
    "",
    "## Türkçe Ana Sayfalar (Turkish Pages)",
    "- [Ana Sayfa](https://resenlegal.com/tr/)",
    "- [Hakkımızda](https://resenlegal.com/tr/about/)",
    "- [Hizmetlerimiz](https://resenlegal.com/tr/services/)",
    "- [Ekibimiz](https://resenlegal.com/tr/team/)",
    "- [Hukuk Blogu](https://resenlegal.com/tr/blog/)",
    "- [Türkçe–İngilizce Hukuk Sözlüğü](https://resenlegal.com/tr/glossary/)",
    "- [İletişim](https://resenlegal.com/tr/contact/)",
    "",
    "## Türkçe Hukuki Hizmetler (Turkish Legal Services)",
    ...llmsTrServiceLines,
    "",
    "## English Legal Guides",
    ...englishGuideLines,
    "",
    "## Turkish Legal Guides",
    ...turkishGuideLines,
    ""
  ];

  fs.writeFileSync(path.join(distPath, "llms.txt"), llmsLines.join("\n"), "utf-8");
  console.log(
    `llms.txt generated successfully in dist/ (${llmsServiceLines.length} EN services, ${llmsTrServiceLines.length} TR services, ${englishGuideLines.length} EN guides, ${turkishGuideLines.length} TR guides).`
  );

  console.log("Prerendering completed successfully!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Prerendering script failed:", err);
  process.exit(1);
});
