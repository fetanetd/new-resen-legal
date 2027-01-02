import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogIn, 
  ArrowLeft, 
  Shield, 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  FileText, 
  LogOut, 
  Search, 
  Trash2, 
  Mail, 
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
  Activity,
  Briefcase,
  Plus,
  Edit2,
  Globe,
  Save,
  Sparkles,
  Wand2,
  Share2,
  Eye,
  TrendingUp,
  X as CloseIcon,
  RefreshCw,
  ShieldCheck,
  Check,
  Info,
  Download,
  Upload,
  Smartphone,
  Monitor,
  Copy,
  Languages,
  ChevronDown,
  ChevronUp,
  Link2
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Link, useNavigate } from 'react-router-dom';
import { cn, generateSlug, getCategoryTranslation, getPostSlug, findTeamMember, getTranslation, isPostPublished, isPostScheduledFuture } from '../lib/utils';
import {
  DEFAULT_BLOG_COVER,
  formatPlainTextToResenArticle,
  buildResenPreviewHtml,
  extractSemanticHtmlFromPreview,
  FormattedResenArticle,
} from '../lib/articleFormatter';
import { readArticleFile } from '../lib/documentReader';
import {
  findMatchingGlossaryTerms,
  buildLegalTranslationPrompt,
  auditArticleTerminology,
  LegalGlossaryEntry,
  TranslationDirection,
} from '../lib/legalGlossary';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { isAdminEmail, setAdminSessionHint } from '../constants/auth';
import { collection, query, orderBy, limit, deleteDoc, doc, updateDoc, getDocs, addDoc, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { useFirestoreCollection } from '../hooks/useFirestoreData';
import BlogForm from '../components/BlogForm';
import { BlogPost, TeamMember } from '../types';
import { BLOG_POSTS as MOCK_BLOG, TEAM as MOCK_TEAM, SERVICES as MOCK_SERVICES } from '../constants/mockData';

const formatDateDMY = (dateStr: string): string => {
  if (!dateStr) return '';
  
  // Try standard javascript Date parsing
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    // Check if the original string was MM-DD-YY by regex
    const mmDdYyMatch = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
    if (mmDdYyMatch) {
      const [, m, dVal, y] = mmDdYyMatch;
      const day = dVal.padStart(2, '0');
      const month = m.padStart(2, '0');
      const year = y.length === 2 ? `20${y}` : y;
      return `${day}-${month}-${year}`;
    }
    
    // Check if YYYY-MM-DD or standard ISO
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  // Fallback split parsing
  const parts = dateStr.split(/[-/.]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      // YYYY-MM-DD -> DD-MM-YYYY
      return `${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[0]}`;
    } else {
      // Assuming MM-DD-YY -> DD-MM-YY (or YYYY)
      const day = parts[1].padStart(2, '0');
      const month = parts[0].padStart(2, '0');
      let year = parts[2];
      if (year.length === 2) year = `20${year}`;
      return `${day}-${month}-${year}`;
    }
  }
  return dateStr;
};

type Tab = 'overview' | 'messages' | 'blog' | 'studio' | 'team' | 'services' | 'logs' | 'settings' | 'ai' | 'seo';

const AIAssistant = ({ isSubmitting: parentSubmitting, logActivity }: { isSubmitting: boolean, logActivity: any }) => {
  const [aiText, setAiText] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [aiMode, setAiMode] = useState<'refine' | 'draft'>('refine');
  const [localLoading, setLocalLoading] = useState(false);

  const handleAIAction = async () => {
    if (!aiText) return;
    setLocalLoading(true);
    try {
      const endpoint = aiMode === 'refine' ? '/api/ai/refine' : '/api/ai/draft-blog';
      const body = aiMode === 'refine' 
        ? { text: aiText, language: 'Turkish' } 
        : { title: aiText, language: 'Turkish' };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) throw new Error('AI action failed');
      const data = await res.json();
      setAiResult(aiMode === 'refine' ? data.refined : data.content);
      await logActivity('AI_ASSISTANT', aiMode, 'manual_input');
    } catch (err) {
      console.error(err);
      alert("AI Assistant failed to process request.");
    } finally {
      setLocalLoading(false);
    }
  };

  const uiLabels = {
    refine: 'Refine Legal Terminology',
    draft: 'Generate Legal Article Draft'
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-5 h-5 text-brand-gold" />
          <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">AI Input Hub</h3>
        </div>
        
        <div className="flex gap-4 p-1 bg-brand-offwhite rounded-sm">
          <button 
            onClick={() => {setAiMode('refine'); setAiText(''); setAiResult('');}}
            className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-black transition-all ${aiMode === 'refine' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy/40 hover:text-brand-navy'}`}
          >
            Refine Legal Language
          </button>
          <button 
            onClick={() => {setAiMode('draft'); setAiText(''); setAiResult('');}}
            className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-black transition-all ${aiMode === 'draft' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy/40 hover:text-brand-navy'}`}
          >
            Draft Legal Article
          </button>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">
            {aiMode === 'refine' ? 'Paste your draft or notes below' : 'Enter the topic or title for the article'}
          </label>
          <textarea 
            rows={10}
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            placeholder={aiMode === 'refine' ? "Enter legal text to professionalize..." : "e.g., New GDPR regulations in Turkey..."}
            className="w-full bg-brand-offwhite border-none p-6 text-xs font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all resize-none leading-relaxed"
          />
        </div>

        <button 
          onClick={handleAIAction}
          disabled={localLoading || !aiText}
          className="w-full bg-brand-gold text-white py-5 text-[10px] uppercase tracking-[0.2em] font-black flex items-center justify-center gap-3 hover:bg-brand-navy transition-all disabled:opacity-50 shadow-lg"
        >
          {localLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          {localLoading ? 'AI is processing...' : uiLabels[aiMode]}
        </button>
      </div>

      <div className="bg-brand-navy p-8 border border-white/5 rounded-sm shadow-xl flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-brand-gold" />
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-white/40">Refined Output</h3>
          </div>
          {aiResult && (
            <button 
              onClick={() => {navigator.clipboard.writeText(aiResult); alert("Copied to clipboard!");}}
              className="text-[10px] uppercase tracking-widest font-bold text-brand-gold hover:text-white"
            >
              Copy Content
            </button>
          )}
        </div>

        <div className="flex-grow bg-white/5 rounded-sm p-8 overflow-y-auto max-h-[500px]">
          {aiResult ? (
            <div className="text-brand-offwhite text-sm font-light leading-loose whitespace-pre-wrap">
              {aiResult}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
              <Shield className="w-12 h-12 mb-6" />
              <p className="text-xs uppercase tracking-widest font-bold">Awaiting AI Input Processing</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function AdminPortal() {
  const { i18n } = useTranslation();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const navigate = useNavigate();

  // Sitemap diagnostics state
  const [sitemapUrls, setSitemapUrls] = useState<string[]>([]);
  const [sitemapLoading, setSitemapLoading] = useState(false);
  const [sitemapError, setSitemapError] = useState<string | null>(null);
  const [lastSitemapFetch, setLastSitemapFetch] = useState<Date | null>(null);
  const [sitemapLogs, setSitemapLogs] = useState<any[]>([]);
  const [sitemapLogsLoading, setSitemapLogsLoading] = useState(false);
  const [isExportingBackup, setIsExportingBackup] = useState(false);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [backupToast, setBackupToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const backupToastTimerRef = useRef<number | null>(null);
  const [isTriggeringDeploy, setIsTriggeringDeploy] = useState(false);
  const [deployStatus, setDeployStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showBackupToast = (type: 'success' | 'error', message: string) => {
    if (backupToastTimerRef.current) {
      window.clearTimeout(backupToastTimerRef.current);
    }
    setBackupToast({ type, message });
    backupToastTimerRef.current = window.setTimeout(() => {
      setBackupToast(null);
      backupToastTimerRef.current = null;
    }, 6500);
  };

  useEffect(() => {
    return () => {
      if (backupToastTimerRef.current) {
        window.clearTimeout(backupToastTimerRef.current);
      }
    };
  }, []);

  const triggerCloudflareDeploy = async (): Promise<{ ok: boolean; message: string }> => {
    if (!auth.currentUser) {
      return { ok: false, message: 'Aktif yönetici oturumu bulunamadı.' };
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/deploy', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      const rawText = await res.text();
      let data: any = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (res.ok) {
        return {
          ok: true,
          message: 'Cloudflare otomatik yayını tetiklendi (~1–2 dk içinde canlıda)',
        };
      }

      const errorParts = [data?.error, data?.details].filter(Boolean);
      const fallbackText =
        rawText && !rawText.trim().startsWith('<')
          ? rawText.trim().slice(0, 200)
          : `HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`;
      return {
        ok: false,
        message: errorParts.length > 0 ? errorParts.join(' — ') : fallbackText,
      };
    } catch (deployErr: any) {
      console.error('Deploy trigger error:', deployErr);
      return {
        ok: false,
        message: deployErr?.message || 'Ağ hatası nedeniyle deploy isteği gönderilemedi.',
      };
    }
  };

  const handleManualDeployTrigger = async () => {
    setIsTriggeringDeploy(true);
    setDeployStatus(null);
    try {
      const result = await triggerCloudflareDeploy();
      setDeployStatus({
        type: result.ok ? 'success' : 'error',
        message: result.ok ? result.message : `Hata: ${result.message}`,
      });
    } finally {
      setIsTriggeringDeploy(false);
    }
  };

  const serializeFirestoreValue = (value: any): any => {
    if (value === null || value === undefined) return value;
    if (typeof value === 'object' && typeof value.toDate === 'function') {
      try {
        return value.toDate().toISOString();
      } catch {
        return String(value);
      }
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (Array.isArray(value)) {
      return value.map(serializeFirestoreValue);
    }
    if (typeof value === 'object') {
      const result: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        result[k] = serializeFirestoreValue(v);
      }
      return result;
    }
    return value;
  };

  const handleExportFirestoreBackup = async () => {
    if (!user || !isAdmin) {
      const msg = 'Hata: Tam yedek indirmek için yetkili yönetici oturumu gereklidir.';
      setBackupStatus(msg);
      showBackupToast('error', msg);
      return;
    }

    setIsExportingBackup(true);
    setBackupStatus(null);

    const backupTargets = [
      { key: 'blogs', firestoreCollection: 'blog' },
      { key: 'services', firestoreCollection: 'services' },
      { key: 'team', firestoreCollection: 'team' },
      { key: 'contactMessages', firestoreCollection: 'contactMessages' },
      { key: 'settings', firestoreCollection: 'settings' },
    ] as const;
    type BackupKey = (typeof backupTargets)[number]['key'];

    try {
      const results = await Promise.allSettled(
        backupTargets.map((target) => getDocs(collection(db, target.firestoreCollection)))
      );

      const collectionsData: Record<BackupKey, any[]> = {
        blogs: [],
        services: [],
        team: [],
        contactMessages: [],
        settings: [],
      };
      const counts: Record<BackupKey, number> = {
        blogs: 0,
        services: 0,
        team: 0,
        contactMessages: 0,
        settings: 0,
      };
      const skippedCollections: string[] = [];
      let quotaExceeded = false;

      results.forEach((result, idx) => {
        const target = backupTargets[idx];
        if (result.status === 'fulfilled') {
          const docs = result.value.docs.map((docSnap) => ({
            id: docSnap.id,
            ...serializeFirestoreValue(docSnap.data()),
          }));
          collectionsData[target.key] = docs;
          counts[target.key] = docs.length;
        } else {
          skippedCollections.push(target.key);
          const errMsg = String((result.reason as any)?.message || '');
          if (errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('resource-exhausted')) {
            quotaExceeded = true;
          }
          console.error(`Failed to read collection "${target.firestoreCollection}" for backup:`, result.reason);
          try {
            handleFirestoreError(result.reason, OperationType.LIST, target.firestoreCollection);
          } catch {
            // Logged without interrupting remaining collection reads
          }
        }
      });

      if (skippedCollections.length === backupTargets.length) {
        const errText = quotaExceeded
          ? 'Hata: Firestore günlük okuma kotası dolduğu için yedek alınamadı.'
          : 'Hata: Firestore koleksiyonları okunamadı. Yetki veya bağlantıyı kontrol edin.';
        setBackupStatus(errText);
        showBackupToast('error', errText);
        return;
      }

      const exportedAt = new Date().toISOString();
      const payload = {
        exportedAt,
        counts,
        collections: collectionsData,
      };

      const fileDate = exportedAt.slice(0, 10);
      const fileName = `resenlegal-firestore-backup-${fileDate}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const summary = `${counts.blogs} blog, ${counts.services} hizmet, ${counts.team} ekip, ${counts.contactMessages} mesaj, ${counts.settings} ayar`;
      if (skippedCollections.length > 0) {
        const msg = `Yedek indirildi (${fileName}): ${summary}. Atlanan: ${skippedCollections.join(', ')}.`;
        setBackupStatus(msg);
        showBackupToast('success', msg);
      } else {
        const msg = `Tam yedek indirildi (${fileName}): ${summary}.`;
        setBackupStatus(msg);
        showBackupToast('success', msg);
      }
    } catch (err: any) {
      console.error('Firestore backup export error:', err);
      const errText = `Hata: Yedek oluşturulamadı (${err?.message || 'Bilinmeyen hata'}).`;
      setBackupStatus(errText);
      showBackupToast('error', errText);
    } finally {
      setIsExportingBackup(false);
    }
  };

  const fetchSitemapLogs = async () => {
    setSitemapLogsLoading(true);
    try {
      const logsCol = collection(db, "sitemapLogs");
      const q = query(logsCol, orderBy("timestamp", "desc"), limit(10));
      const snapshot = await getDocs(q);
      const logsList: any[] = [];
      snapshot.forEach((doc) => {
        logsList.push({ id: doc.id, ...doc.data() });
      });
      setSitemapLogs(logsList);
    } catch (err: any) {
      console.error("Error fetching sitemap logs:", err);
    } finally {
      setSitemapLogsLoading(false);
    }
  };

  const fetchSitemapDiagnostics = async () => {
    setSitemapLoading(true);
    setSitemapError(null);
    try {
      const response = await fetch('/sitemap.xml?triggeredBy=Admin');
      if (!response.ok) {
        throw new Error(`Failed to load sitemap.xml: Status ${response.status}`);
      }
      const text = await response.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, "text/xml");
      
      const parserError = xmlDoc.getElementsByTagName("parsererror");
      if (parserError.length > 0) {
        throw new Error("sitemap.xml is not valid XML");
      }

      const locElements = xmlDoc.getElementsByTagName("loc");
      const urls: string[] = [];
      for (let i = 0; i < locElements.length; i++) {
        const url = locElements[i].textContent?.trim();
        if (url) {
          urls.push(url);
        }
      }
      setSitemapUrls(urls);
      setLastSitemapFetch(new Date());
      await fetchSitemapLogs();
    } catch (err: any) {
      console.error("Sitemap diagnostic error:", err);
      setSitemapError(err.message || "Failed to fetch sitemap");
      await fetchSitemapLogs();
    } finally {
      setSitemapLoading(false);
    }
  };

  const extractLinksFromContent = (content: string, postId: string, postTitle: string, lang: string) => {
    if (!content || typeof content !== 'string') return [];
    const links: any[] = [];

    // Match markdown links: [text](url)
    const mdRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;
    while ((match = mdRegex.exec(content)) !== null) {
      const text = match[1].trim();
      const url = match[2].trim();
      const isExternal = url.startsWith('http://') || url.startsWith('https://');
      links.push({ url, text, isExternal, postId, postTitle, lang });
    }

    // Match HTML links: <a href="url">text</a>
    const htmlRegex = /<a\s+(?:[^>]*?\s+)?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    while ((match = htmlRegex.exec(content)) !== null) {
      const url = match[1].trim();
      const text = match[2].replace(/<[^>]*>/g, '').trim();
      const isExternal = url.startsWith('http://') || url.startsWith('https://');
      if (!links.some(l => l.url === url)) {
        links.push({ url, text, isExternal, postId, postTitle, lang });
      }
    }

    return links;
  };

  const runLinkScan = async () => {
    if (isScanningLinks) return;
    setIsScanningLinks(true);
    
    try {
      const mergedPosts = [...firestoreBlog];
      MOCK_BLOG.forEach(mockPost => {
        if (!mergedPosts.find(p => p.id === mockPost.id)) {
          mergedPosts.push(mockPost as any as BlogPost);
        }
      });

      const extracted: any[] = [];
      mergedPosts.forEach(post => {
        const title = post.title?.tr || post.title?.en || (typeof post.title === 'string' ? post.title : '');
        const contentObj = post.content || {};
        
        Object.keys(contentObj).forEach(lang => {
          const text = contentObj[lang];
          if (text && typeof text === 'string') {
            const links = extractLinksFromContent(text, post.id, title, lang);
            extracted.push(...links);
          }
        });
      });

      if (extracted.length === 0) {
        setLinkScanResults([]);
        const nowStr = new Date().toLocaleString('tr-TR');
        setLastScanTime(nowStr);
        localStorage.setItem('resen_seo_link_scan', '[]');
        localStorage.setItem('resen_seo_link_scan_time', nowStr);
        setIsScanningLinks(false);
        return;
      }

      setScanProgress({ current: 0, total: extracted.length, articleTitle: 'Scanning internal routing...' });

      const allServices = [...firestoreServices];
      MOCK_SERVICES.forEach(ms => {
        if (!allServices.find((s: any) => s.id === ms.id)) {
          allServices.push(ms);
        }
      });

      const results = extracted.map(link => {
        const url = link.url;
        
        if (url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#')) {
          return {
            ...link,
            status: 'ok',
            statusCode: 200
          };
        }

        let isInternal = !link.isExternal;
        let internalPath: string | null = null;
        
        if (isInternal) {
          internalPath = url;
        } else {
          try {
            const parsed = new URL(url);
            const domainList = ['resenlegal.com', 'resen.legal', 'localhost', window.location.hostname];
            if (domainList.some(d => parsed.hostname.includes(d))) {
              isInternal = true;
              internalPath = parsed.pathname + parsed.search + parsed.hash;
            }
          } catch {
            // Safe fallback
          }
        }

        if (isInternal) {
          const path = internalPath || url;
          const cleanPath = path.split(/[?#]/)[0];
          
          if (cleanPath === '/' || cleanPath === '') {
            return { ...link, isExternal: false, status: 'ok', statusCode: 200 };
          }
          
          const staticRoutes = ['/about', '/services', '/team', '/resen-gate', '/blog'];
          if (staticRoutes.includes(cleanPath)) {
            return { ...link, isExternal: false, status: 'ok', statusCode: 200 };
          }

          if (cleanPath.startsWith('/blog/')) {
            const slug = cleanPath.replace(/^\/blog\//, '');
            const postExists = mergedPosts.some(p => {
              const postSlug = getPostSlug(p);
              return p.id === slug || postSlug === slug;
            });
            if (postExists) {
              return { ...link, isExternal: false, status: 'ok', statusCode: 200 };
            } else {
              return { ...link, isExternal: false, status: 'broken', statusCode: 404, error: 'Target article slug does not exist' };
            }
          }

          if (cleanPath.startsWith('/service/')) {
            const svcId = cleanPath.replace(/^\/service\//, '');
            const serviceExists = allServices.some(s => s.id === svcId);
            if (serviceExists) {
              return { ...link, isExternal: false, status: 'ok', statusCode: 200 };
            } else {
              return { ...link, isExternal: false, status: 'broken', statusCode: 404, error: 'Target service page does not exist' };
            }
          }

          return { ...link, isExternal: false, status: 'broken', statusCode: 404, error: 'Unrecognized internal path' };
        }

        return { ...link, isExternal: true, status: 'pending' };
      });

      const pendingExternals = results.filter(r => r.isExternal && r.status === 'pending');
      const uniqueExternalUrls = Array.from(new Set(pendingExternals.map(r => r.url)));

      setScanProgress(prev => ({ ...prev, current: results.length - pendingExternals.length }));

      const chunkSize = 5;
      for (let i = 0; i < uniqueExternalUrls.length; i += chunkSize) {
        const chunk = uniqueExternalUrls.slice(i, i + chunkSize);
        const progressCount = results.length - pendingExternals.length + i;
        setScanProgress({
          current: progressCount,
          total: results.length,
          articleTitle: `Checking ${chunk.length} external link(s)...`
        });

        try {
          const response = await fetch('/api/seo/check-links', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ urls: chunk })
          });

          if (response.ok) {
            const { results: scanResultsList } = await response.json();
            scanResultsList.forEach((scanResultItem: any) => {
              results.forEach(r => {
                if (r.url === scanResultItem.url && r.status === 'pending') {
                  r.status = scanResultItem.status;
                  r.statusCode = scanResultItem.code;
                  r.error = scanResultItem.error;
                }
              });
            });
          } else {
            chunk.forEach(url => {
              results.forEach(r => {
                if (r.url === url && r.status === 'pending') {
                  r.status = 'broken';
                  r.error = `HTTP Error ${response.status}`;
                }
              });
            });
          }
        } catch (err: any) {
          chunk.forEach(url => {
            results.forEach(r => {
              if (r.url === url && r.status === 'pending') {
                r.status = 'broken';
                r.error = err.message || 'Verification failed';
              }
            });
          });
        }
      }

      results.forEach(r => {
        if (r.status === 'pending') {
          r.status = 'broken';
          r.error = 'Scan timed out';
        }
      });

      setLinkScanResults(results);
      const timeStr = new Date().toLocaleString('tr-TR');
      setLastScanTime(timeStr);
      localStorage.setItem('resen_seo_link_scan', JSON.stringify(results));
      localStorage.setItem('resen_seo_link_scan_time', timeStr);
    } catch (err) {
      console.error('Link scanning error:', err);
    } finally {
      setIsScanningLinks(false);
    }
  };

  const handleFixLink = (postId: string) => {
    const mergedPosts = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPosts.find(p => p.id === mockPost.id)) {
        mergedPosts.push(mockPost as any as BlogPost);
      }
    });
    const post = mergedPosts.find(p => p.id === postId);
    if (post) {
      setEditingBlogPost(post);
      setIsBlogFormOpen(true);
    }
  };

  const generateSeoPdfReport = () => {
    const mergedPosts = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPosts.find(p => p.id === mockPost.id)) {
        mergedPosts.push(mockPost as any as BlogPost);
      }
    });

    const analyzedPosts = mergedPosts.map(post => {
      const trTitle = post.title?.tr || post.title?.en || (typeof post.title === 'string' ? post.title : '');
      const trExcerpt = post.excerpt?.tr || post.excerpt?.en || (typeof post.excerpt === 'string' ? post.excerpt : '');
      const trDesc = post.metaDescription || trExcerpt;
      const slug = getPostSlug(post);
      const keywordsStr = post.seoKeywords || '';
      const keywordsList = keywordsStr ? keywordsStr.split(',').map(k => k.trim()).filter(Boolean) : [];
      const hasImage = !!post.image;
      const hasLanguage = !!post.language;

      const checks = [
        {
          id: 'title',
          name: 'Meta Title Tag',
          status: !trTitle ? 'fail' : (trTitle.length >= 40 && trTitle.length <= 70) ? 'pass' : 'warn'
        },
        {
          id: 'description',
          name: 'Meta Description',
          status: !trDesc ? 'fail' : (trDesc.length >= 100 && trDesc.length <= 200) ? 'pass' : 'warn'
        },
        {
          id: 'canonical',
          name: 'Canonical Tag Link',
          status: !slug ? 'fail' : /^[a-z0-9-_]+$/.test(slug) ? 'pass' : 'warn'
        },
        {
          id: 'keywords',
          name: 'SEO Focus Keywords',
          status: keywordsList.length >= 3 ? 'pass' : (keywordsList.length > 0 ? 'warn' : 'fail')
        },
        {
          id: 'ogImage',
          name: 'Open Graph (OG) Image',
          status: hasImage ? 'pass' : 'fail'
        },
        {
          id: 'language',
          name: 'HTML Lang Directive',
          status: hasLanguage ? 'pass' : 'warn'
        }
      ];

      const totalPoints = checks.reduce((acc, c) => acc + (c.status === 'pass' ? 2 : c.status === 'warn' ? 1 : 0), 0);
      const maxPoints = checks.length * 2;
      const score = Math.round((totalPoints / maxPoints) * 100);

      let rating: 'Excellent' | 'Good' | 'Needs Work' | 'Critical' = 'Critical';
      if (score >= 90) rating = 'Excellent';
      else if (score >= 75) rating = 'Good';
      else if (score >= 50) rating = 'Needs Work';

      return {
        post,
        score,
        rating,
        title: trTitle,
        slug,
        category: post.category,
        language: post.language || 'tr',
        checks
      };
    });

    const overallScore = Math.round(analyzedPosts.reduce((acc, p) => acc + p.score, 0) / Math.max(analyzedPosts.length, 1));
    const countExcellent = analyzedPosts.filter(p => p.rating === 'Excellent').length;
    const countGood = analyzedPosts.filter(p => p.rating === 'Good').length;
    const countNeedsWork = analyzedPosts.filter(p => p.rating === 'Needs Work').length;
    const countCritical = analyzedPosts.filter(p => p.rating === 'Critical').length;

    const missingTitles = analyzedPosts.filter(p => p.checks.find(c => c.id === 'title')?.status === 'fail').length;
    const missingDescriptions = analyzedPosts.filter(p => p.checks.find(c => c.id === 'description')?.status === 'fail').length;
    const missingKeywords = analyzedPosts.filter(p => p.checks.find(c => c.id === 'keywords')?.status === 'fail').length;
    const missingSlugs = analyzedPosts.filter(p => p.checks.find(c => c.id === 'canonical')?.status === 'fail').length;

    const toPdfSafeString = (str: any): string => {
      if (!str) return '';
      const stringVal = typeof str === 'string' ? str : (str.tr || str.en || '');
      const map: { [key: string]: string } = {
        'ş': 's', 'Ş': 'S',
        'ç': 'c', 'Ç': 'C',
        'ğ': 'g', 'Ğ': 'G',
        'ı': 'i', 'İ': 'I',
        'ö': 'o', 'Ö': 'O',
        'ü': 'u', 'Ü': 'U',
        'â': 'a', 'Â': 'A'
      };
      return stringVal.replace(/[şŞçÇğĞıİöÖüÜâÂ]/g, match => map[match] || match);
    };

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Page Accent Header
    doc.setFillColor(15, 32, 53);
    doc.rect(0, 0, 210, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('RESEN LEGAL & CONSULTANCY - SEO AUDIT REPORT', 15, 10);

    // Document Title
    doc.setTextColor(15, 32, 53);
    doc.setFontSize(18);
    doc.text('SEO HEALTH AUDIT REPORT', 15, 30);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleString('tr-TR')}`, 15, 36);
    doc.text('Scope: Full Blog Meta-Tag & Search Indexing Audit', 15, 41);

    // Divider Line
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 46, 195, 46);

    // Summary Box
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 52, 180, 32, 'F');

    doc.setTextColor(15, 32, 53);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('EXECUTIVE SUMMARY METRICS', 20, 59);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Overall SEO Health Score: ${overallScore}%`, 20, 66);
    doc.text(`Total Articles Audited: ${analyzedPosts.length}`, 20, 72);
    doc.text(`Excellent: ${countExcellent} | Good: ${countGood} | Needs Work: ${countNeedsWork} | Critical: ${countCritical}`, 20, 78);

    doc.setFont('helvetica', 'bold');
    doc.text('CRITICAL ISSUES DETECTED', 115, 59);
    doc.setFont('helvetica', 'normal');
    doc.text(`- Missing Meta Description: ${missingDescriptions}`, 115, 66);
    doc.text(`- Missing SEO Keywords: ${missingKeywords}`, 115, 72);
    doc.text(`- Missing Slugs / Canonicals: ${missingSlugs}`, 115, 78);

    let y = 95;
    let pageNumber = 1;

    analyzedPosts.forEach((postAnalysis, idx) => {
      if (y + 35 > 277) {
        // Page footer
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${pageNumber}`, 195, 287, { align: 'right' });
        doc.text('Confidential - Resen Legal Admin Portal', 15, 287);
        
        doc.addPage();
        pageNumber++;
        y = 25;
        
        // Running Header on new page
        doc.setFillColor(15, 32, 53);
        doc.rect(0, 0, 210, 12, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text('RESEN LEGAL & CONSULTANCY - SEO AUDIT REPORT', 15, 8);
      }

      // Border and card backgrounds
      doc.setDrawColor(230, 235, 240);
      doc.setFillColor(255, 255, 255);
      doc.rect(15, y, 180, 32, 'DF');

      // Title & Score Row
      doc.setTextColor(15, 32, 53);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      
      let titleStr = toPdfSafeString(postAnalysis.title);
      if (titleStr.length > 55) {
        titleStr = titleStr.substring(0, 52) + '...';
      }
      doc.text(`${idx + 1}. ${titleStr}`, 19, y + 6);

      // Score Badge background
      if (postAnalysis.score >= 90) {
        doc.setFillColor(220, 252, 231); // green
        doc.setTextColor(22, 101, 52);
      } else if (postAnalysis.score >= 75) {
        doc.setFillColor(209, 250, 229); // emerald
        doc.setTextColor(6, 95, 70);
      } else if (postAnalysis.score >= 50) {
        doc.setFillColor(254, 243, 199); // amber
        doc.setTextColor(146, 64, 14);
      } else {
        doc.setFillColor(254, 226, 226); // red
        doc.setTextColor(153, 27, 27);
      }
      doc.rect(142, y + 2, 48, 6, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(`SCORE: ${postAnalysis.score}% (${postAnalysis.rating.toUpperCase()})`, 144, y + 6);

      // Reset style for fields
      doc.setTextColor(100, 100, 100);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);

      const titleCheck = postAnalysis.checks.find(c => c.id === 'title')?.status;
      const descCheck = postAnalysis.checks.find(c => c.id === 'description')?.status;
      const canonicalCheck = postAnalysis.checks.find(c => c.id === 'canonical')?.status;
      const keywordsCheck = postAnalysis.checks.find(c => c.id === 'keywords')?.status;
      const ogImageCheck = postAnalysis.checks.find(c => c.id === 'ogImage')?.status;
      const langCheck = postAnalysis.checks.find(c => c.id === 'language')?.status;

      const getStatusLabel = (status: string | undefined) => {
        if (status === 'pass') return 'PASS';
        if (status === 'warn') return 'WARN';
        return 'FAIL';
      };

      const setStatusColor = (status: string | undefined) => {
        if (status === 'pass') {
          doc.setTextColor(34, 139, 34); // green
        } else if (status === 'warn') {
          doc.setTextColor(218, 112, 21); // orange
        } else {
          doc.setTextColor(220, 20, 60); // crimson
        }
      };

      // Col 1
      doc.setTextColor(80, 80, 80);
      doc.text(`Slug: /${postAnalysis.slug}`, 19, y + 13);
      doc.text(`Lang: ${postAnalysis.language.toUpperCase()}`, 19, y + 19);
      doc.text(`Category: ${toPdfSafeString(postAnalysis.category)}`, 19, y + 25);

      // Col 2
      doc.setTextColor(120, 120, 120);
      doc.text('Title Tag:', 90, y + 13);
      setStatusColor(titleCheck);
      doc.text(getStatusLabel(titleCheck), 120, y + 13);

      doc.setTextColor(120, 120, 120);
      doc.text('Meta Desc:', 90, y + 19);
      setStatusColor(descCheck);
      doc.text(getStatusLabel(descCheck), 120, y + 19);

      doc.setTextColor(120, 120, 120);
      doc.text('Canonical:', 90, y + 25);
      setStatusColor(canonicalCheck);
      doc.text(getStatusLabel(canonicalCheck), 120, y + 25);

      // Col 3
      doc.setTextColor(120, 120, 120);
      doc.text('Keywords:', 140, y + 13);
      setStatusColor(keywordsCheck);
      doc.text(getStatusLabel(keywordsCheck), 170, y + 13);

      doc.setTextColor(120, 120, 120);
      doc.text('OG Image:', 140, y + 19);
      setStatusColor(ogImageCheck);
      doc.text(getStatusLabel(ogImageCheck), 170, y + 19);

      doc.setTextColor(120, 120, 120);
      doc.text('Lang Tag:', 140, y + 25);
      setStatusColor(langCheck);
      doc.text(getStatusLabel(langCheck), 170, y + 25);

      y += 35;
    });

    // Page footer for last page
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${pageNumber}`, 195, 287, { align: 'right' });
    doc.text('Confidential - Resen Legal Admin Portal', 15, 287);

    // Save PDF
    doc.save(`Resen_Legal_SEO_Audit_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  useEffect(() => {
    if (activeTab === 'settings') {
      fetchSitemapDiagnostics();
      fetchSitemapLogs();
    }
  }, [activeTab]);

  // Blog states
  const [isBlogFormOpen, setIsBlogFormOpen] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);
  const [blogSearchQuery, setBlogSearchQuery] = useState('');
  const [blogSelectedCategory, setBlogSelectedCategory] = useState('');
  const [blogSelectedStatus, setBlogSelectedStatus] = useState<'' | 'published' | 'draft' | 'scheduled'>('');
  const [selectedSharePost, setSelectedSharePost] = useState<any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Blog backup import states
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importPreviewData, setImportPreviewData] = useState<{
    totalInFile: number;
    newToImport: any[];
    skippedExisting: { id: string; title: string; reason: string }[];
    invalidItems: number;
  } | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'analyzing' | 'importing' | 'completed'>('idle');
  const [importResultSummary, setImportResultSummary] = useState<{
    importedCount: number;
    skippedCount: number;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Blog slug edit states
  const [editingSlugs, setEditingSlugs] = useState<Record<string, string>>({});
  const [slugSaveError, setSlugSaveError] = useState<string | null>(null);
  const [slugSaveSuccess, setSlugSaveSuccess] = useState<string | null>(null);
  const [isUpdatingSlug, setIsUpdatingSlug] = useState<string | null>(null);

  // SEO Health States
  const [seoSearchQuery, setSeoSearchQuery] = useState('');
  const [seoHealthFilter, setSeoHealthFilter] = useState<'all' | 'Excellent' | 'Good' | 'Needs Work' | 'Critical'>('all');
  const [seoLanguageFilter, setSeoLanguageFilter] = useState<'all' | 'tr' | 'en'>('all');
  const [selectedSeoPostId, setSelectedSeoPostId] = useState<string | null>(null);

  // Link Scanner States
  const [isScanningLinks, setIsScanningLinks] = useState(false);
  const [scanProgress, setScanProgress] = useState({ current: 0, total: 0, articleTitle: '' });
  const [linkScanResults, setLinkScanResults] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('resen_seo_link_scan');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [lastScanTime, setLastScanTime] = useState<string | null>(() => {
    return localStorage.getItem('resen_seo_link_scan_time') || null;
  });
  const [linkFilter, setLinkFilter] = useState<'all' | 'broken' | 'ok'>('broken');
  const [linkTypeFilter, setLinkTypeFilter] = useState<'all' | 'internal' | 'external'>('all');

  // Google SERP Snippet Preview Tool States
  const [isSerpModalOpen, setIsSerpModalOpen] = useState(false);
  const [serpSelectedPost, setSerpSelectedPost] = useState<BlogPost | null>(null);
  const [serpTitle, setSerpTitle] = useState('Türkiye’de İkamet İzni Başvurusu ve Rehber | Resen Legal');
  const [serpMetaDesc, setSerpMetaDesc] = useState('Türkiye’de oturma izni (ikamet izni) türleri, başvuru şartları, uzatma süreçleri ve yabancılar hukuku kapsamında dikkat edilmesi gereken hukuki detaylar.');
  const [serpSlug, setSerpSlug] = useState('turkiyede-ikamet-izni-basvurusu');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [serpIsSaving, setSerpIsSaving] = useState(false);
  const [serpSaveSuccess, setSerpSaveSuccess] = useState<string | null>(null);
  const [serpSaveError, setSerpSaveError] = useState<string | null>(null);

  const openSerpPreviewModal = (post?: BlogPost | null) => {
    setSerpSelectedPost(post || null);
    setSerpSaveSuccess(null);
    setSerpSaveError(null);
    if (post) {
      const trTitle = typeof post.title === 'string' ? post.title : (post.title?.tr || post.title?.en || '');
      const trExcerpt = typeof post.excerpt === 'string' ? post.excerpt : (post.excerpt?.tr || post.excerpt?.en || '');
      setSerpTitle(post.metaTitle || trTitle);
      setSerpMetaDesc(post.metaDescription || trExcerpt);
      setSerpSlug(getPostSlug(post));
    } else {
      setSerpTitle('Türkiye’de İkamet İzni Başvurusu ve Rehber | Resen Legal');
      setSerpMetaDesc('Türkiye’de oturma izni (ikamet izni) türleri, başvuru şartları, uzatma süreçleri ve yabancılar hukuku kapsamında dikkat edilmesi gereken hukuki detaylar.');
      setSerpSlug('turkiyede-ikamet-izni-basvurusu');
    }
    setIsSerpModalOpen(true);
  };

  const handleSelectSerpPost = (postId: string) => {
    setSerpSaveSuccess(null);
    setSerpSaveError(null);
    if (!postId) {
      setSerpSelectedPost(null);
      setSerpTitle('Türkiye’de İkamet İzni Başvurusu ve Rehber | Resen Legal');
      setSerpMetaDesc('Türkiye’de oturma izni (ikamet izni) türleri, başvuru şartları, uzatma süreçleri ve yabancılar hukuku kapsamında dikkat edilmesi gereken hukuki detaylar.');
      setSerpSlug('turkiyede-ikamet-izni-basvurusu');
      return;
    }

    const merged = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!merged.find(p => p.id === mockPost.id)) {
        merged.push(mockPost as any as BlogPost);
      }
    });

    const found = merged.find(p => p.id === postId);
    if (found) {
      setSerpSelectedPost(found);
      const trTitle = typeof found.title === 'string' ? found.title : (found.title?.tr || found.title?.en || '');
      const trExcerpt = typeof found.excerpt === 'string' ? found.excerpt : (found.excerpt?.tr || found.excerpt?.en || '');
      setSerpTitle(found.metaTitle || trTitle);
      setSerpMetaDesc(found.metaDescription || trExcerpt);
      setSerpSlug(getPostSlug(found));
    }
  };

  const saveSerpMetadataToPost = async () => {
    if (!serpSelectedPost || !serpSelectedPost.id) {
      setSerpSaveError('No saved article selected. Please pick an existing article from the dropdown to save changes.');
      return;
    }

    try {
      setSerpIsSaving(true);
      setSerpSaveError(null);
      setSerpSaveSuccess(null);

      const cleanedSerpSlug = serpSlug.trim().toLowerCase().replace(/[\s_]+/g, '-');
      if (/^\d+$/.test(cleanedSerpSlug)) {
        setSerpSaveError("Slug cannot be numeric only. Please use descriptive words, for example: ingilterede-sirket-kurulusu.");
        setSerpIsSaving(false);
        return;
      }

      const postRef = doc(db, 'blog', serpSelectedPost.id);
      await updateDoc(postRef, {
        metaTitle: serpTitle.trim(),
        metaDescription: serpMetaDesc.trim(),
        slug: cleanedSerpSlug
      });

      await logActivity('UPDATE', 'blog', serpSelectedPost.id);
      setSerpSaveSuccess('Successfully saved meta title, description and slug to Firestore!');
    } catch (err: any) {
      console.error('Error saving SERP metadata:', err);
      setSerpSaveError('Failed to update Firestore: ' + (err.message || 'Unknown error'));
    } finally {
      setSerpIsSaving(false);
    }
  };

  // Settings State
  const [seoConfig, setSeoConfig] = useState({
    title: 'Resen Legal & Consultancy',
    description: 'Specialist Legal Counsel in International Law, Corporate Governance, and Dispute Resolution.',
    keywords: 'legal, law, consultancy, corporate, international law'
  });

  const { data: firestoreBlog } = useFirestoreCollection<BlogPost>('blog', 'date', 'desc');
  const { data: firestoreTeam } = useFirestoreCollection<TeamMember>('team', 'order', 'asc');
  const { data: firestoreServices } = useFirestoreCollection<any>('services', 'order', 'asc');

  const teamMembers = useMemo(() => {
    const merged = [...firestoreTeam];
    MOCK_TEAM.forEach(mockMember => {
      const idx = merged.findIndex(m => m.id === mockMember.id || m.name.toLowerCase() === mockMember.name.toLowerCase());
      if (idx === -1) {
        merged.push(mockMember as any as TeamMember);
      } else if (mockMember.id === '1' || mockMember.name.toLowerCase().includes('fetanet')) {
        merged[idx] = {
          ...merged[idx],
          bio: mockMember.bio,
          role: mockMember.role || merged[idx].role
        };
      }
    });
    return merged;
  }, [firestoreTeam]);

  // Sync Fetanet Darıoğlu bio to Firestore if admin is logged in
  useEffect(() => {
    if (!user || (user.email !== 'fetanetdarioglu@gmail.com' && user.email !== 'resenlegal@gmail.com')) return;
    const fetanetInDb = firestoreTeam.find(m => m.id === '1' || m.name.toLowerCase() === 'fetanet darıoğlu');
    if (fetanetInDb && fetanetInDb.bio?.en !== MOCK_TEAM[0].bio.en) {
      setDoc(doc(db, 'team', '1'), {
        ...fetanetInDb,
        bio: MOCK_TEAM[0].bio,
        role: MOCK_TEAM[0].role
      }, { merge: true }).catch(err => {
        console.warn('Auto-sync of team bio deferred:', err);
      });
    }
  }, [user, firestoreTeam]);

  const blogCategories = useMemo(() => {
    const mergedPosts = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPosts.find(p => p.id === mockPost.id)) {
        mergedPosts.push(mockPost as any as BlogPost);
      }
    });
    return Array.from(new Set(mergedPosts.map(p => p.category))).filter(Boolean).sort();
  }, [firestoreBlog]);

  // Article Studio (100% client-side formatter) state & helpers
  const studioServicesList = useMemo(() => {
    const merged = [...firestoreServices];
    MOCK_SERVICES.forEach((mockSvc) => {
      if (!merged.find((s) => s.id === mockSvc.id || s.title?.en === mockSvc.title.en)) {
        merged.push(mockSvc);
      }
    });
    return merged;
  }, [firestoreServices]);

  const studioCategories = useMemo(() => {
    const set = new Set<string>();
    studioServicesList.forEach((svc) => {
      const catName = typeof svc.title === 'string' ? svc.title : svc.title?.en;
      if (catName) set.add(catName);
    });
    blogCategories.forEach((c) => {
      if (c) set.add(c);
    });
    return Array.from(set).sort();
  }, [studioServicesList, blogCategories]);

  const studioAuthorOptions = useMemo(() => {
    const options: { id: string; name: string }[] = [{ id: 'resen-legal', name: 'Resen Legal' }];
    teamMembers.forEach((member) => {
      if (member.id !== 'resen-legal') {
        options.push({ id: member.id, name: member.name });
      }
    });
    return options;
  }, [teamMembers]);

  interface StudioDraftPane {
    rawText: string;
    includeDisclaimer: boolean;
    formatted: FormattedResenArticle | null;
    title: string;
    slug: string;
    excerpt: string;
    metaTitle: string;
    seoMeta: string;
    seoKeywords: string;
    imageAlt: string;
    htmlContent: string;
    linkFilterCategory: string;
    selectedLinkIds: string[];
  }

  interface StudioTranslationState {
    direction: TranslationDirection;
    matchedTerms: LegalGlossaryEntry[];
    prompt: string;
    copied: boolean;
    showPrompt: boolean;
  }

  const createEmptyStudioPane = (defaultCategory: string): StudioDraftPane => ({
    rawText: '',
    includeDisclaimer: true,
    formatted: null,
    title: '',
    slug: '',
    excerpt: '',
    metaTitle: '',
    seoMeta: '',
    seoKeywords: '',
    imageAlt: '',
    htmlContent: '',
    linkFilterCategory: defaultCategory || 'ALL',
    selectedLinkIds: [],
  });

  const getTodayDateString = (): string => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const defaultStudioCategory = MOCK_SERVICES[0]?.title?.en || 'Immigration Law';

  const [studioMode, setStudioMode] = useState<'single' | 'bilingual'>('single');
  const [studioBilingualTab, setStudioBilingualTab] = useState<'tr' | 'en'>('tr');
  const [studioLang, setStudioLang] = useState<'tr' | 'en'>('tr');
  const [studioCategory, setStudioCategory] = useState<string>(defaultStudioCategory);
  const [studioAuthorId, setStudioAuthorId] = useState<string>('resen-legal');
  const [studioDate, setStudioDate] = useState<string>(() => getTodayDateString());
  const [studioImage, setStudioImage] = useState<string>(DEFAULT_BLOG_COVER);

  // Single-language mode state (100% preserved)
  const [studioRawText, setStudioRawText] = useState<string>('');
  const [studioIncludeDisclaimer, setStudioIncludeDisclaimer] = useState<boolean>(true);
  const [studioFormatted, setStudioFormatted] = useState<FormattedResenArticle | null>(null);
  const [studioTitle, setStudioTitle] = useState<string>('');
  const [studioSlug, setStudioSlug] = useState<string>('');
  const [studioExcerpt, setStudioExcerpt] = useState<string>('');
  const [studioMetaTitle, setStudioMetaTitle] = useState<string>('');
  const [studioSeoMeta, setStudioSeoMeta] = useState<string>('');
  const [studioSeoKeywords, setStudioSeoKeywords] = useState<string>('');
  const [studioImageAlt, setStudioImageAlt] = useState<string>('');
  const [studioHtmlContent, setStudioHtmlContent] = useState<string>('');
  const [studioLinkFilterCategory, setStudioLinkFilterCategory] = useState<string>('ALL');
  const [studioSelectedLinkIds, setStudioSelectedLinkIds] = useState<string[]>([]);

  // Bilingual mode independent TR & EN panes
  const [studioBilingualPanes, setStudioBilingualPanes] = useState<Record<'tr' | 'en', StudioDraftPane>>(() => ({
    tr: createEmptyStudioPane(defaultStudioCategory),
    en: createEmptyStudioPane(defaultStudioCategory),
  }));

  // Zero-API Legal Translation Assistant state per tab
  const [studioTranslationByTab, setStudioTranslationByTab] = useState<
    Record<'tr' | 'en', StudioTranslationState | null>
  >({
    tr: null,
    en: null,
  });

  const [studioSavingMode, setStudioSavingMode] = useState<'draft' | 'published' | null>(null);
  const [studioImportingFile, setStudioImportingFile] = useState<boolean>(false);
  const studioFileInputRef = useRef<HTMLInputElement | null>(null);
  const [studioPreviewMode, setStudioPreviewMode] = useState<'preview' | 'edit'>('preview');
  const [studioAuditExpanded, setStudioAuditExpanded] = useState<boolean>(false);
  const studioVisualEditorRef = useRef<HTMLDivElement | null>(null);
  const [studioFeedback, setStudioFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const updateBilingualPane = (
    lang: 'tr' | 'en',
    updater: Partial<StudioDraftPane> | ((prev: StudioDraftPane) => StudioDraftPane)
  ) => {
    setStudioBilingualPanes((prev) => ({
      ...prev,
      [lang]:
        typeof updater === 'function'
          ? updater(prev[lang])
          : { ...prev[lang], ...updater },
    }));
  };

  const syncStudioVisualEditor = (): string | null => {
    if (studioPreviewMode !== 'edit' || !studioVisualEditorRef.current) return null;
    const targetLang: 'tr' | 'en' = studioMode === 'bilingual' ? studioBilingualTab : studioLang;
    const cleanedHtml = extractSemanticHtmlFromPreview(
      studioVisualEditorRef.current.innerHTML,
      targetLang
    );

    if (studioMode === 'bilingual') {
      updateBilingualPane(studioBilingualTab, (prev) => ({
        ...prev,
        htmlContent: cleanedHtml,
        formatted: prev.formatted ? { ...prev.formatted, htmlContent: cleanedHtml } : prev.formatted,
      }));
    } else {
      setStudioHtmlContent(cleanedHtml);
      setStudioFormatted((prev) => (prev ? { ...prev, htmlContent: cleanedHtml } : prev));
    }

    return cleanedHtml;
  };

  const handleSetStudioPreviewMode = (nextMode: 'preview' | 'edit') => {
    if (nextMode === studioPreviewMode) return;
    if (studioPreviewMode === 'edit') {
      syncStudioVisualEditor();
    }
    setStudioPreviewMode(nextMode);
  };

  const handleSwitchStudioBilingualTab = (nextTab: 'tr' | 'en') => {
    if (nextTab === studioBilingualTab) return;
    if (studioPreviewMode === 'edit') {
      syncStudioVisualEditor();
      setStudioPreviewMode('preview');
    }
    setStudioBilingualTab(nextTab);
  };

  const handleSwitchStudioMode = (nextMode: 'single' | 'bilingual') => {
    if (nextMode === studioMode) return;
    const syncedHtml = studioPreviewMode === 'edit' ? syncStudioVisualEditor() : null;
    if (studioPreviewMode === 'edit') {
      setStudioPreviewMode('preview');
    }
    setStudioFeedback(null);

    const effectiveSingleHtml = syncedHtml ?? studioHtmlContent;

    // Carry over active single-mode draft into matching bilingual tab if that tab is still empty
    if (nextMode === 'bilingual') {
      const targetLang = studioLang;
      const targetPane = studioBilingualPanes[targetLang];
      const hasSingleDraft = Boolean(
        studioRawText.trim() || studioTitle.trim() || effectiveSingleHtml.trim()
      );
      const targetIsEmpty =
        !targetPane.rawText.trim() &&
        !targetPane.title.trim() &&
        !targetPane.htmlContent.trim();

      if (hasSingleDraft && targetIsEmpty) {
        updateBilingualPane(targetLang, {
          rawText: studioRawText,
          includeDisclaimer: studioIncludeDisclaimer,
          formatted: studioFormatted
            ? { ...studioFormatted, htmlContent: effectiveSingleHtml }
            : studioFormatted,
          title: studioTitle,
          slug: studioSlug,
          excerpt: studioExcerpt,
          metaTitle: studioMetaTitle,
          seoMeta: studioSeoMeta,
          seoKeywords: studioSeoKeywords,
          imageAlt: studioImageAlt,
          htmlContent: effectiveSingleHtml,
          linkFilterCategory: studioLinkFilterCategory,
          selectedLinkIds: studioSelectedLinkIds,
        });
      }
      setStudioBilingualTab(targetLang);
    }

    setStudioMode(nextMode);
  };

  useEffect(() => {
    if (studioCategories.length > 0 && !studioCategories.includes(studioCategory)) {
      setStudioCategory(studioCategories[0]);
    }
  }, [studioCategories, studioCategory]);

  useEffect(() => {
    if (studioCategory) {
      setStudioLinkFilterCategory(studioCategory);
      setStudioBilingualPanes((prev) => ({
        tr: { ...prev.tr, linkFilterCategory: studioCategory },
        en: { ...prev.en, linkFilterCategory: studioCategory },
      }));
    }
  }, [studioCategory]);

  useEffect(() => {
    if (
      studioAuthorId !== 'resen-legal' &&
      teamMembers.length > 0 &&
      !teamMembers.some((m) => m.id === studioAuthorId)
    ) {
      setStudioAuthorId('resen-legal');
    }
  }, [teamMembers, studioAuthorId]);

  useEffect(() => {
    setStudioSelectedLinkIds([]);
  }, [studioLang]);

  const activeStudioLang: 'tr' | 'en' = studioMode === 'bilingual' ? studioBilingualTab : studioLang;
  const activeStudioPane: StudioDraftPane =
    studioMode === 'bilingual'
      ? studioBilingualPanes[studioBilingualTab]
      : {
          rawText: studioRawText,
          includeDisclaimer: studioIncludeDisclaimer,
          formatted: studioFormatted,
          title: studioTitle,
          slug: studioSlug,
          excerpt: studioExcerpt,
          metaTitle: studioMetaTitle,
          seoMeta: studioSeoMeta,
          seoKeywords: studioSeoKeywords,
          imageAlt: studioImageAlt,
          htmlContent: studioHtmlContent,
          linkFilterCategory: studioLinkFilterCategory,
          selectedLinkIds: studioSelectedLinkIds,
        };

  const studioActiveAuditText = useMemo(
    () =>
      [activeStudioPane.title, activeStudioPane.htmlContent || activeStudioPane.rawText]
        .filter((part) => Boolean(part && part.trim()))
        .join('\n\n'),
    [activeStudioPane.title, activeStudioPane.htmlContent, activeStudioPane.rawText]
  );

  const studioTerminologyAudit = useMemo(
    () => auditArticleTerminology(studioActiveAuditText, activeStudioLang),
    [studioActiveAuditText, activeStudioLang]
  );

  useEffect(() => {
    if (studioPreviewMode === 'edit' && studioVisualEditorRef.current) {
      studioVisualEditorRef.current.innerHTML = buildResenPreviewHtml(
        activeStudioPane.htmlContent,
        activeStudioLang
      );
    }
  }, [studioPreviewMode]);

  const buildStudioInternalLinkCandidates = (
    targetLang: 'tr' | 'en',
    slugValue: string,
    titleValue: string
  ) => {
    const items: {
      id: string;
      label: string;
      href: string;
      badge: string;
      categoryKey: string;
      categoryLabel: string;
      kind: 'service' | 'blog';
    }[] = [];
    const currentSlugLower = generateSlug(
      slugValue.trim() || titleValue.trim()
    ).toLowerCase();

    // 1. All service detail pages
    studioServicesList.forEach((svc) => {
      if (!svc || !svc.id) return;
      const enTitle = (typeof svc.title === 'string' ? svc.title : svc.title?.en || '').trim();
      const svcLabel =
        (typeof svc.title === 'string'
          ? svc.title
          : getTranslation(svc.title, targetLang)) || enTitle;
      items.push({
        id: `service:${svc.id}`,
        label: svcLabel,
        href: `/service/${svc.id}/`,
        badge: targetLang === 'tr' ? 'Hizmet' : 'Service',
        categoryKey: enTitle.toLowerCase(),
        categoryLabel: svcLabel,
        kind: 'service',
      });
    });

    // 2. All published Firestore blog posts matching targetLang (excluding current slug)
    firestoreBlog.forEach((post) => {
      if (!isPostPublished(post)) return;

      const postLang = ((post as any).language || '').toLowerCase();
      if (postLang) {
        if (!postLang.startsWith(targetLang)) return;
      } else if (typeof post.title === 'object' && !post.title?.[targetLang]) {
        return;
      }

      const postSlug = getPostSlug(post);
      if (!postSlug) return;
      if (currentSlugLower && postSlug.toLowerCase() === currentSlugLower) return;

      const rawCategory = (post.category || '').trim();
      const label =
        (typeof post.title === 'string'
          ? post.title
          : post.title?.[targetLang] || getPostTitle(post)) || postSlug;
      items.push({
        id: `blog:${post.id || postSlug}`,
        label,
        href: `/blog/${postSlug}/`,
        badge: targetLang === 'tr' ? 'Makale' : 'Article',
        categoryKey: rawCategory.toLowerCase(),
        categoryLabel: rawCategory
          ? getCategoryTranslation(rawCategory, targetLang, studioServicesList)
          : targetLang === 'tr'
          ? 'Genel'
          : 'General',
        kind: 'blog',
      });
    });

    return items;
  };

  const studioAllInternalLinkCandidates = useMemo(
    () =>
      buildStudioInternalLinkCandidates(
        activeStudioLang,
        activeStudioPane.slug,
        activeStudioPane.title
      ),
    [
      firestoreBlog,
      studioServicesList,
      activeStudioLang,
      activeStudioPane.slug,
      activeStudioPane.title,
    ]
  );

  const studioInternalLinkSuggestions = useMemo(() => {
    if (activeStudioPane.linkFilterCategory === 'ALL') {
      return studioAllInternalLinkCandidates;
    }

    const targetCatLower = (activeStudioPane.linkFilterCategory || '').trim().toLowerCase();
    return studioAllInternalLinkCandidates.filter((item) => {
      if (item.categoryKey === targetCatLower) return true;
      if (item.kind === 'service' && item.categoryLabel.trim().toLowerCase() === targetCatLower) {
        return true;
      }
      return false;
    });
  }, [studioAllInternalLinkCandidates, activeStudioPane.linkFilterCategory]);

  const handleToggleStudioLink = (linkId: string) => {
    if (studioMode === 'bilingual') {
      updateBilingualPane(studioBilingualTab, (prev) => ({
        ...prev,
        selectedLinkIds: prev.selectedLinkIds.includes(linkId)
          ? prev.selectedLinkIds.filter((id) => id !== linkId)
          : [...prev.selectedLinkIds, linkId],
      }));
      return;
    }
    setStudioSelectedLinkIds((prev) =>
      prev.includes(linkId) ? prev.filter((id) => id !== linkId) : [...prev, linkId]
    );
  };

  const syncInternalLinksIntoHtml = (
    currentHtml: string,
    selectedIds: string[],
    targetLang: 'tr' | 'en',
    slugValue: string,
    titleValue: string
  ): { updatedHtml: string; insertedCount: number; headingText: string } => {
    const candidates = buildStudioInternalLinkCandidates(targetLang, slugValue, titleValue);
    const selectedItems = candidates.filter((item) => selectedIds.includes(item.id));
    const headingText = targetLang === 'en' ? 'Related Guides' : 'İlgili Rehberler';

    // Strip any previously inserted internal links block so repeated calls never duplicate
    const existingBlockRe = /\n*<!-- resen-internal-links -->[\s\S]*?<!-- \/resen-internal-links -->\n*/g;
    const baseHtml = currentHtml.replace(existingBlockRe, '\n\n').replace(/\n{3,}/g, '\n\n').trim();

    if (selectedItems.length === 0) {
      return { updatedHtml: baseHtml, insertedCount: 0, headingText };
    }

    const escapeLinkAttrOrText = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const linksBlock = [
      '<!-- resen-internal-links -->',
      `<h2>${headingText}</h2>`,
      '<ul>',
      ...selectedItems.map(
        (item) =>
          `  <li><a href="${escapeLinkAttrOrText(item.href)}">${escapeLinkAttrOrText(item.label)}</a></li>`
      ),
      '</ul>',
      '<!-- /resen-internal-links -->',
    ].join('\n');

    const disclaimerRe = /<h2\b[^>]*>\s*(?:Uyarı|Yasal Uyarı|Hukuki Uyarı|Disclaimer|Legal Disclaimer)\s*<\/h2>/i;
    const disclaimerMatch = baseHtml.match(disclaimerRe);

    let updatedHtml: string;
    if (disclaimerMatch && disclaimerMatch.index !== undefined) {
      const before = baseHtml.slice(0, disclaimerMatch.index).trimEnd();
      const after = baseHtml.slice(disclaimerMatch.index).trimStart();
      updatedHtml = `${before}\n\n${linksBlock}\n\n${after}`;
    } else {
      updatedHtml = `${baseHtml}\n\n${linksBlock}`;
    }

    return { updatedHtml, insertedCount: selectedItems.length, headingText };
  };

  const handleInsertStudioInternalLinks = () => {
    const currentHtml = activeStudioPane.htmlContent;
    const currentSelectedIds = activeStudioPane.selectedLinkIds;

    if (!currentHtml.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'İç link eklemek için önce ham metni dönüştürün.',
      });
      return;
    }

    const { updatedHtml, insertedCount, headingText } = syncInternalLinksIntoHtml(
      currentHtml,
      currentSelectedIds,
      activeStudioLang,
      activeStudioPane.slug,
      activeStudioPane.title
    );

    if (insertedCount === 0) {
      if (studioMode === 'bilingual') {
        updateBilingualPane(studioBilingualTab, (prev) => ({
          ...prev,
          htmlContent: updatedHtml,
          formatted: prev.formatted ? { ...prev.formatted, htmlContent: updatedHtml } : prev.formatted,
        }));
      } else {
        setStudioHtmlContent(updatedHtml);
        setStudioFormatted((prev) => (prev ? { ...prev, htmlContent: updatedHtml } : prev));
      }
      setStudioFeedback({
        type: 'success',
        message: 'Seçili iç link olmadığı için mevcut iç link bloğu kaldırıldı.',
      });
      return;
    }

    if (studioMode === 'bilingual') {
      updateBilingualPane(studioBilingualTab, (prev) => ({
        ...prev,
        htmlContent: updatedHtml,
        formatted: prev.formatted ? { ...prev.formatted, htmlContent: updatedHtml } : prev.formatted,
      }));
    } else {
      setStudioHtmlContent(updatedHtml);
      setStudioFormatted((prev) => (prev ? { ...prev, htmlContent: updatedHtml } : prev));
    }
    setStudioPreviewMode('preview');

    setStudioFeedback({
      type: 'success',
      message: `${insertedCount} iç link "${headingText}" başlığı altında ${
        studioMode === 'bilingual' ? `${activeStudioLang.toUpperCase()} ` : ''
      }yazıya eklendi.`,
    });
  };

  const handleFormatStudioArticle = () => {
    setStudioFeedback(null);
    setStudioPreviewMode('preview');
    const raw = activeStudioPane.rawText;
    if (!raw.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'Lütfen önce ham makale metnini sol alana yapıştırın.',
      });
      return;
    }

    const result = formatPlainTextToResenArticle(
      raw,
      activeStudioLang,
      studioCategory,
      activeStudioPane.includeDisclaimer
    );

    if (studioMode === 'bilingual') {
      updateBilingualPane(studioBilingualTab, {
        formatted: result,
        title: result.title,
        slug: result.slug,
        excerpt: result.excerpt,
        metaTitle: result.metaTitle,
        seoMeta: result.seoMeta,
        seoKeywords: result.seoKeywords,
        imageAlt: result.imageAlt,
        htmlContent: result.htmlContent,
      });
    } else {
      setStudioFormatted(result);
      setStudioTitle(result.title);
      setStudioSlug(result.slug);
      setStudioExcerpt(result.excerpt);
      setStudioMetaTitle(result.metaTitle);
      setStudioSeoMeta(result.seoMeta);
      setStudioSeoKeywords(result.seoKeywords);
      setStudioImageAlt(result.imageAlt);
      setStudioHtmlContent(result.htmlContent);
    }
  };

  const handleStudioFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStudioFeedback(null);
    setStudioPreviewMode('preview');
    setStudioImportingFile(true);

    try {
      const extractedText = await readArticleFile(file);
      if (!extractedText.trim()) {
        setStudioFeedback({
          type: 'error',
          message: `"${file.name}" dosyasında okunabilir metin bulunamadı.`,
        });
        return;
      }

      const result = formatPlainTextToResenArticle(
        extractedText,
        activeStudioLang,
        studioCategory,
        activeStudioPane.includeDisclaimer
      );

      if (studioMode === 'bilingual') {
        updateBilingualPane(studioBilingualTab, {
          rawText: extractedText,
          formatted: result,
          title: result.title,
          slug: result.slug,
          excerpt: result.excerpt,
          metaTitle: result.metaTitle,
          seoMeta: result.seoMeta,
          seoKeywords: result.seoKeywords,
          imageAlt: result.imageAlt,
          htmlContent: result.htmlContent,
        });
      } else {
        setStudioRawText(extractedText);
        setStudioFormatted(result);
        setStudioTitle(result.title);
        setStudioSlug(result.slug);
        setStudioExcerpt(result.excerpt);
        setStudioMetaTitle(result.metaTitle);
        setStudioSeoMeta(result.seoMeta);
        setStudioSeoKeywords(result.seoKeywords);
        setStudioImageAlt(result.imageAlt);
        setStudioHtmlContent(result.htmlContent);
      }

      setStudioFeedback({
        type: 'success',
        message: `"${file.name}" yüklendi ve Resen formatına çevrildi ✓`,
      });
    } catch (err: any) {
      setStudioFeedback({
        type: 'error',
        message: err?.message || 'Dosya okunurken bir hata oluştu.',
      });
    } finally {
      e.target.value = '';
      setStudioImportingFile(false);
    }
  };

  const copyTextToClipboardSafe = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleGenerateTranslationPrompt = async () => {
    setStudioFeedback(null);
    const tabLang = studioBilingualTab;
    const direction: TranslationDirection = tabLang === 'tr' ? 'tr-to-en' : 'en-to-tr';
    const pane = studioBilingualPanes[tabLang];

    const rawTrimmed = pane.rawText.trim();
    const htmlTrimmed = pane.htmlContent.trim();
    const explicitTitle = pane.title.trim();

    if (!rawTrimmed && !htmlTrimmed && !explicitTitle) {
      setStudioFeedback({
        type: 'error',
        message: `Çeviri promptu oluşturmak için önce ${tabLang.toUpperCase()} sekmesine kaynak makale metnini girin.`,
      });
      return;
    }

    let sourceTitle = explicitTitle;
    let sourceBody = rawTrimmed || htmlTrimmed;

    if (rawTrimmed) {
      const lines = rawTrimmed.replace(/\r\n/g, '\n').split('\n');
      const firstNonEmptyIdx = lines.findIndex((l) => l.trim().length > 0);
      if (firstNonEmptyIdx !== -1) {
        const firstLineClean = lines[firstNonEmptyIdx]
          .trim()
          .replace(/^#{1,6}\s+/, '')
          .replace(/\*\*(.+?)\*\*/g, '$1')
          .trim();
        const restBody = lines.slice(firstNonEmptyIdx + 1).join('\n').trim();
        if (!sourceTitle) {
          sourceTitle = firstLineClean;
          if (restBody) sourceBody = restBody;
        } else if (
          restBody &&
          firstLineClean.toLocaleLowerCase('tr-TR') === sourceTitle.toLocaleLowerCase('tr-TR')
        ) {
          sourceBody = restBody;
        }
      }
    }

    const scanText = `${sourceTitle}\n\n${sourceBody}`;
    const matchedTerms = findMatchingGlossaryTerms(scanText, direction);
    const prompt = buildLegalTranslationPrompt({
      title: sourceTitle,
      bodyText: sourceBody,
      direction,
      matchedTerms,
    });

    const copied = await copyTextToClipboardSafe(prompt);

    setStudioTranslationByTab((prev) => ({
      ...prev,
      [tabLang]: {
        direction,
        matchedTerms,
        prompt,
        copied,
        showPrompt: prev[tabLang]?.showPrompt ?? false,
      },
    }));

    setStudioFeedback({
      type: 'success',
      message: copied
        ? `${direction === 'tr-to-en' ? 'TR → EN' : 'EN → TR'} hukuki çeviri promptu ${matchedTerms.length} resmi terim eşleşmesiyle oluşturuldu ve panoya kopyalandı.`
        : `${direction === 'tr-to-en' ? 'TR → EN' : 'EN → TR'} hukuki çeviri promptu oluşturuldu (${matchedTerms.length} terim). Önizlemeden kopyalayabilirsiniz.`,
    });
  };

  const handleStudioSave = async (status: 'draft' | 'published') => {
    setStudioFeedback(null);

    const syncedHtml = studioPreviewMode === 'edit' ? syncStudioVisualEditor() : null;
    const effectiveHtmlContent = syncedHtml ?? studioHtmlContent;

    const trimmedTitle = studioTitle.trim();
    const cleanedSlug = generateSlug(studioSlug.trim() || trimmedTitle);

    if (!trimmedTitle) {
      setStudioFeedback({
        type: 'error',
        message: 'Başlık boş olamaz. Önce metni dönüştürün veya bir başlık girin.',
      });
      return;
    }
    if (!effectiveHtmlContent.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'İçerik boş olamaz. Lütfen önce "Resen Formatına Çevir & SEO Hazırla" butonuna basın.',
      });
      return;
    }
    if (!cleanedSlug || /^\d+$/.test(cleanedSlug)) {
      setStudioFeedback({
        type: 'error',
        message: 'Geçerli bir URL slug girin (yalnızca rakamlardan oluşamaz).',
      });
      return;
    }
    if (!studioCategory.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'Lütfen bir kategori seçin.',
      });
      return;
    }

    setStudioSavingMode(status);
    try {
      const lang = studioLang;
      const trimmedExcerpt = studioExcerpt.trim();
      const finalHtmlContent =
        studioSelectedLinkIds.length > 0
          ? syncInternalLinksIntoHtml(
              effectiveHtmlContent,
              studioSelectedLinkIds,
              lang,
              studioSlug,
              trimmedTitle
            ).updatedHtml
          : effectiveHtmlContent;
      const finalTitle = { tr: trimmedTitle, en: trimmedTitle, [lang]: trimmedTitle };
      const finalExcerpt = { tr: trimmedExcerpt, en: trimmedExcerpt, [lang]: trimmedExcerpt };
      const finalContent = { tr: finalHtmlContent, en: finalHtmlContent, [lang]: finalHtmlContent };

      const dbData = {
        title: finalTitle,
        excerpt: finalExcerpt,
        content: finalContent,
        image: studioImage.trim() || DEFAULT_BLOG_COVER,
        category: studioCategory,
        authorId: studioAuthorId || 'resen-legal',
        date: studioDate.trim() || getTodayDateString(),
        seoMeta: studioSeoMeta.trim(),
        seoKeywords: studioSeoKeywords.trim(),
        status,
        publishAt: '',
        language: lang,
        slug: cleanedSlug,
        imageAlt: studioImageAlt.trim() || trimmedTitle,
        metaTitle: studioMetaTitle.trim(),
      };

      const docRef = await addDoc(collection(db, 'blog'), dbData);
      await logActivity('CREATE', 'blog', docRef.id);

      setStudioRawText('');
      setStudioFormatted(null);
      setStudioTitle('');
      setStudioSlug('');
      setStudioExcerpt('');
      setStudioMetaTitle('');
      setStudioSeoMeta('');
      setStudioSeoKeywords('');
      setStudioImageAlt('');
      setStudioHtmlContent('');
      setStudioSelectedLinkIds([]);
      setStudioTranslationByTab({ tr: null, en: null });
      setStudioPreviewMode('preview');
      setStudioAuditExpanded(false);
      setStudioImage(DEFAULT_BLOG_COVER);
      setStudioDate(getTodayDateString());
      if (studioFileInputRef.current) {
        studioFileInputRef.current.value = '';
      }

      if (status === 'published') {
        const deployResult = await triggerCloudflareDeploy();
        if (deployResult.ok) {
          setStudioFeedback({
            type: 'success',
            message: `Makale yayına alındı ve Blog listesine eklendi (/blog/${cleanedSlug}/). ${deployResult.message}.`,
          });
        } else {
          setStudioFeedback({
            type: 'error',
            message: `Makale veritabanına kaydedildi (/blog/${cleanedSlug}/), ancak Cloudflare otomatik yayını tetiklenemedi: ${deployResult.message}`,
          });
        }
      } else {
        setStudioFeedback({
          type: 'success',
          message: `Makale taslak olarak kaydedildi ve Blog listesine eklendi (/blog/${cleanedSlug}/).`,
        });
      }
    } catch (err: any) {
      console.error('Article Studio save error:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'blog');
      } catch {
        // Logged without crashing UI
      }
      setStudioFeedback({
        type: 'error',
        message: `Kayıt sırasında hata oluştu: ${err?.message || 'Bilinmeyen hata'}`,
      });
    } finally {
      setStudioSavingMode(null);
    }
  };

  const handleStudioBilingualSave = async (status: 'draft' | 'published') => {
    setStudioFeedback(null);

    const syncedHtml = studioPreviewMode === 'edit' ? syncStudioVisualEditor() : null;

    const trPane =
      studioBilingualTab === 'tr' && syncedHtml !== null
        ? { ...studioBilingualPanes.tr, htmlContent: syncedHtml }
        : studioBilingualPanes.tr;
    const enPane =
      studioBilingualTab === 'en' && syncedHtml !== null
        ? { ...studioBilingualPanes.en, htmlContent: syncedHtml }
        : studioBilingualPanes.en;

    const trTitle = trPane.title.trim();
    const enTitle = enPane.title.trim();
    const trSlug = generateSlug(trPane.slug.trim() || trTitle);
    const enSlug = generateSlug(enPane.slug.trim() || enTitle);

    if (!studioCategory.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'Lütfen üst alandan ortak bir kategori seçin.',
      });
      return;
    }

    if (!trTitle || !trPane.htmlContent.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'TR sekmesinde başlık ve formatlanmış içerik eksik. Lütfen önce TR metnini dönüştürün.',
      });
      return;
    }
    if (!trSlug || /^\d+$/.test(trSlug)) {
      setStudioFeedback({
        type: 'error',
        message: 'TR sekmesi için geçerli bir URL slug girin (yalnızca rakamlardan oluşamaz).',
      });
      return;
    }

    if (!enTitle || !enPane.htmlContent.trim()) {
      setStudioFeedback({
        type: 'error',
        message: 'EN sekmesinde başlık ve formatlanmış içerik eksik. Lütfen önce EN metnini dönüştürün.',
      });
      return;
    }
    if (!enSlug || /^\d+$/.test(enSlug)) {
      setStudioFeedback({
        type: 'error',
        message: 'EN sekmesi için geçerli bir URL slug girin (yalnızca rakamlardan oluşamaz).',
      });
      return;
    }

    if (trSlug.toLowerCase() === enSlug.toLowerCase()) {
      setStudioFeedback({
        type: 'error',
        message: 'TR ve EN makalelerinin URL slug değerleri birbirinden farklı olmalıdır.',
      });
      return;
    }

    setStudioSavingMode(status);
    try {
      const selectedDate = studioDate.trim() || getTodayDateString();
      const coverUrl = studioImage.trim() || DEFAULT_BLOG_COVER;
      const authorId = studioAuthorId || 'resen-legal';

      const trExcerpt = trPane.excerpt.trim();
      const enExcerpt = enPane.excerpt.trim();

      const finalTrHtmlContent =
        trPane.selectedLinkIds.length > 0
          ? syncInternalLinksIntoHtml(
              trPane.htmlContent,
              trPane.selectedLinkIds,
              'tr',
              trPane.slug,
              trTitle
            ).updatedHtml
          : trPane.htmlContent;

      const finalEnHtmlContent =
        enPane.selectedLinkIds.length > 0
          ? syncInternalLinksIntoHtml(
              enPane.htmlContent,
              enPane.selectedLinkIds,
              'en',
              enPane.slug,
              enTitle
            ).updatedHtml
          : enPane.htmlContent;

      const trDocData = {
        title: { tr: trTitle, en: trTitle },
        excerpt: { tr: trExcerpt, en: trExcerpt },
        content: { tr: finalTrHtmlContent, en: finalTrHtmlContent },
        image: coverUrl,
        category: studioCategory,
        authorId,
        date: selectedDate,
        seoMeta: trPane.seoMeta.trim(),
        seoKeywords: trPane.seoKeywords.trim(),
        status,
        publishAt: '',
        language: 'tr' as const,
        slug: trSlug,
        imageAlt: trPane.imageAlt.trim() || trTitle,
        metaTitle: trPane.metaTitle.trim(),
        linkedPostSlug: enSlug,
        linkedPostLang: 'en' as const,
      };

      const enDocData = {
        title: { tr: enTitle, en: enTitle },
        excerpt: { tr: enExcerpt, en: enExcerpt },
        content: { tr: finalEnHtmlContent, en: finalEnHtmlContent },
        image: coverUrl,
        category: studioCategory,
        authorId,
        date: selectedDate,
        seoMeta: enPane.seoMeta.trim(),
        seoKeywords: enPane.seoKeywords.trim(),
        status,
        publishAt: '',
        language: 'en' as const,
        slug: enSlug,
        imageAlt: enPane.imageAlt.trim() || enTitle,
        metaTitle: enPane.metaTitle.trim(),
        linkedPostSlug: trSlug,
        linkedPostLang: 'tr' as const,
      };

      const [trDocRef, enDocRef] = await Promise.all([
        addDoc(collection(db, 'blog'), trDocData),
        addDoc(collection(db, 'blog'), enDocData),
      ]);

      await Promise.all([
        logActivity('CREATE', 'blog', trDocRef.id),
        logActivity('CREATE', 'blog', enDocRef.id),
      ]);

      setStudioBilingualPanes({
        tr: createEmptyStudioPane(studioCategory),
        en: createEmptyStudioPane(studioCategory),
      });
      setStudioSelectedLinkIds([]);
      setStudioTranslationByTab({ tr: null, en: null });
      setStudioPreviewMode('preview');
      setStudioAuditExpanded(false);
      setStudioImage(DEFAULT_BLOG_COVER);
      setStudioDate(getTodayDateString());
      if (studioFileInputRef.current) {
        studioFileInputRef.current.value = '';
      }

      if (status === 'published') {
        const deployResult = await triggerCloudflareDeploy();
        if (deployResult.ok) {
          setStudioFeedback({
            type: 'success',
            message: `Çift dilli makale çifti bağlantılı olarak yayına alındı: TR (/blog/${trSlug}/) ↔ EN (/blog/${enSlug}/). ${deployResult.message}.`,
          });
        } else {
          setStudioFeedback({
            type: 'error',
            message: `Çift dilli makale çifti veritabanına kaydedildi (TR /blog/${trSlug}/ ↔ EN /blog/${enSlug}/), ancak Cloudflare otomatik yayını tetiklenemedi: ${deployResult.message}`,
          });
        }
      } else {
        setStudioFeedback({
          type: 'success',
          message: `Çift dilli makale çifti bağlantılı taslak olarak kaydedildi: TR (/blog/${trSlug}/) ↔ EN (/blog/${enSlug}/).`,
        });
      }
    } catch (err: any) {
      console.error('Bilingual Article Studio save error:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'blog');
      } catch {
        // Logged without crashing UI
      }
      setStudioFeedback({
        type: 'error',
        message: `Çift dil kaydı sırasında hata oluştu: ${err?.message || 'Bilinmeyen hata'}`,
      });
    } finally {
      setStudioSavingMode(null);
    }
  };

  const totalViews = useMemo(() => {
    return firestoreBlog.reduce((acc, current) => acc + (current.views || 0), 0);
  }, [firestoreBlog]);

  const topArticles = useMemo(() => {
    return [...firestoreBlog]
      .filter(p => (p.views || 0) > 0)
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5);
  }, [firestoreBlog]);
  const { data: inquiries, loading: inquiriesLoading, error: inquiriesError } = useFirestoreCollection<any>('contactMessages', 'createdAt', 'desc');
  const { data: logs } = useFirestoreCollection<any>('activityLogs', 'timestamp', 'desc');

  const getPostTitle = (post: any) => {
    if (!post) return '';
    if (typeof post.title === 'string') return post.title;
    return post.title?.tr || post.title?.en || Object.values(post.title || {})[0] || '';
  };

  const getPostExcerpt = (post: any) => {
    if (!post) return '';
    if (typeof post.excerpt === 'string') return post.excerpt;
    return post.excerpt?.tr || post.excerpt?.en || Object.values(post.excerpt || {})[0] || '';
  };

  const deleteBlogPost = async (postId: string) => {
    if (!window.confirm("Bu makaleyi sistemden kalıcı olarak kaldırmak istediğinize emin misiniz?")) return;
    try {
      const targetPost = firestoreBlog.find(p => p.id === postId);
      const wasPublished = (targetPost as any)?.status === 'published';

      await deleteDoc(doc(db, 'blog', postId));
      await logActivity('DELETE', 'blog', postId);

      if (wasPublished) {
        try {
          const token = await user?.getIdToken();
          if (token) {
            fetch('/api/deploy', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              }
            }).then(res => {
              if (res.ok) {
                console.log("Delete deploy trigger accepted by server.");
              } else {
                console.error("Delete deploy trigger rejected:", res.status);
              }
            }).catch(e => console.error("Error calling deploy on delete:", e));
          }
        } catch (tokenErr) {
          console.error("Failed to get token for delete deploy:", tokenErr);
        }
        alert("Yayınlanmış makale silindi. Site yaklaşık 2 dakika içinde güncellenecek");
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blog/${postId}`);
    }
  };

  const handleUpdateSlug = async (postId: string, newSlug: string) => {
    try {
      setSlugSaveError(null);
      setSlugSaveSuccess(null);
      setIsUpdatingSlug(postId);
      
      const cleanedSlug = newSlug
        .toString()
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
        .replace(/[çışğöüıÇİŞĞÖÜİ]/g, char => {
          const trMap: Record<string, string> = {
            'ç': 'c', 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ö': 'o', 'ü': 'u',
            'Ç': 'C', 'İ': 'I', 'Ş': 'S', 'Ğ': 'G', 'Ö': 'O', 'Ü': 'U'
          };
          return trMap[char] || char;
        })
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');

      if (!cleanedSlug) {
        setSlugSaveError("Slug boş bırakılamaz.");
        setIsUpdatingSlug(null);
        return;
      }

      if (/^\d+$/.test(cleanedSlug)) {
        setSlugSaveError("Slug cannot be numeric only. Please use descriptive words, for example: ingilterede-sirket-kurulusu.");
        setIsUpdatingSlug(null);
        return;
      }

      // Update in Firestore
      const postRef = doc(db, 'blog', postId);
      await updateDoc(postRef, { slug: cleanedSlug });

      setSlugSaveSuccess(`URL bağlantısı "${cleanedSlug}" olarak başarıyla güncellendi!`);
      
      // Clear local editing state for this post
      setEditingSlugs(prev => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });

      // Log the activity
      await addDoc(collection(db, 'activityLogs'), {
        action: `Blog URL Slug Güncellendi: ${cleanedSlug}`,
        timestamp: new Date().toISOString(),
        details: { postId, slug: cleanedSlug }
      });
    } catch (err: any) {
      setSlugSaveError(`Slug güncellenirken hata oluştu: ${err.message}`);
    } finally {
      setIsUpdatingSlug(null);
    }
  };

  useEffect(() => {
    // Load SEO settings from Firestore if available
    const loadSettings = async () => {
      try {
        const settingsSnap = await getDocs(collection(db, 'settings'));
        if (!settingsSnap.empty) {
          const data = settingsSnap.docs[0].data();
          if (data.seo) setSeoConfig(data.seo);
        }
      } catch (err) {
        // Silently log permission errors during initial load
        if (!(err instanceof Error && err.message.includes('permissions'))) {
          console.error("Failed to load settings:", err);
        }
      }
    };
    loadSettings();
  }, [user]);

  const logActivity = async (action: string, targetType: string, targetId: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'activityLogs'), {
        adminId: user.uid,
        adminEmail: user.email,
        action,
        targetType,
        targetId,
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.error("Failed to log activity:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      const isUserAdmin = isAdminEmail(authUser?.email);
      setIsAdmin(isUserAdmin);
      setAdminSessionHint(isUserAdmin);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsSubmitting(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        setError("Login target aborted.");
      } else {
        setError("Login failure. Verify credentials.");
        console.error(error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setAdminSessionHint(false);
      navigate('/');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!window.confirm("Permanently delete this inquiry?")) return;
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
      await logActivity('DELETE', 'contactMessages', id);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`);
    }
  };

  const summarizeInquiry = async (text: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (!res.ok) throw new Error('AI summarization failed');
      const data = await res.json();
      alert(`AI SUMMARY:\n\n${data.summary}`);
      await logActivity('AI_ACTION', 'summarize', 'inquiry');
    } catch (err) {
      console.error(err);
      alert("AI Summarization failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const refineText = async (text: string, currentId: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/ai/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: 'Turkish' }) // Defaulting to Turkish or detecting would be better
      });
      if (!res.ok) throw new Error('AI refinement failed');
      const data = await res.json();
      
      if (window.confirm(`REFINED LEGAL TEXT:\n\n${data.refined}\n\nApply this refinement?`)) {
        // Logic to update the relevant field would go here if we tracked what we're refining
        console.log("Refinement accepted:", data.refined);
      }
      await logActivity('AI_ACTION', 'refine', currentId);
    } catch (err) {
      console.error(err);
      alert("AI Refinement failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSEO = async () => {
    setIsSubmitting(true);
    try {
      await setDoc(doc(db, 'settings', 'global'), {
        seo: seoConfig,
        updatedAt: serverTimestamp()
      });
      await logActivity('UPDATE', 'settings', 'global');
      alert("SEO Settings updated successfully.");
    } catch (err) {
      console.error("Save failure:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogs = () => (
    <div className="bg-white border border-brand-navy/5 rounded-sm shadow-sm overflow-hidden">
      <div className="p-8 border-b border-brand-navy/5 flex items-center justify-between">
        <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">Portal Activity Audit</h3>
        <Activity className="w-5 h-5 text-brand-gold" />
      </div>
      <div className="divide-y divide-brand-navy/5 max-h-[600px] overflow-y-auto">
        {logs.sort((a: any, b: any) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0)).map((log: any) => (
          <div key={log.id} className="p-6 flex items-start justify-between hover:bg-brand-offwhite transition-colors">
            <div className="flex gap-4">
              <div className={`p-2 rounded-full ${
                log.action === 'DELETE' ? 'bg-red-50 text-red-600' : 
                log.action === 'CREATE' ? 'bg-green-50 text-green-600' : 'bg-brand-navy/5 text-brand-navy'
              }`}>
                {log.action === 'DELETE' ? <Trash2 className="w-3.5 h-3.5" /> : 
                 log.action === 'CREATE' ? <Plus className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
              </div>
              <div>
                <div className="text-xs font-bold text-brand-navy">
                  <span className="uppercase text-[10px] opacity-40 mr-2">{log.adminEmail}</span>
                  {log.action} {log.targetType}
                </div>
                <div className="text-[10px] text-brand-navy/40 mt-1">
                  Target ID: <span className="font-mono">{log.targetId}</span>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-brand-navy/40 font-bold whitespace-nowrap">
              {log.timestamp?.toDate().toLocaleString()}
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="p-24 text-center text-brand-navy/40 text-xs italic">
            No activity logs available.
          </div>
        )}
      </div>
    </div>
  );

  const renderSettings = () => {
    // Collect all published blog posts
    const mergedPostsForSitemapCheck = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPostsForSitemapCheck.find(p => p.id === mockPost.id)) {
        mergedPostsForSitemapCheck.push(mockPost as any as BlogPost);
      }
    });

    return (
      <div className="max-w-3xl space-y-8">
        <div className="bg-white p-12 border border-brand-navy/5 rounded-sm shadow-sm space-y-8">
          <div className="flex items-center gap-4">
            <Globe className="w-6 h-6 text-brand-gold" />
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">SEO & Global Metadata</h3>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Site Title</label>
              <input 
                type="text" 
                value={seoConfig.title}
                onChange={(e) => setSeoConfig({...seoConfig, title: e.target.value})}
                className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Meta Description</label>
              <textarea 
                rows={4}
                value={seoConfig.description}
                onChange={(e) => setSeoConfig({...seoConfig, description: e.target.value})}
                className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Keywords (Comma separated)</label>
              <input 
                type="text" 
                value={seoConfig.keywords}
                onChange={(e) => setSeoConfig({...seoConfig, keywords: e.target.value})}
                className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all"
              />
            </div>
          </div>

          <button 
            onClick={handleSaveSEO}
            disabled={isSubmitting}
            className="bg-brand-navy text-white px-10 py-5 text-[10px] uppercase tracking-[0.2em] font-black flex items-center gap-3 hover:bg-brand-gold transition-all disabled:opacity-50 shadow-xl"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Updating System...' : 'Save Site Settings'}
          </button>
        </div>

        {/* Firestore Backup Card */}
        <div className="bg-white p-12 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <ShieldCheck className="w-6 h-6 text-brand-gold" />
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">
              Veritabanı Yedeği (Firestore Backup)
            </h3>
          </div>

          <p className="text-xs text-brand-navy/70 leading-relaxed">
            Tüm blog yazılarını, ekip üyelerini, hizmetleri, site ayarlarını ve iletişim mesajlarını canlı siteyi etkilemeden tek bir tarihli <code className="font-mono text-brand-navy">.json</code> dosyası olarak bilgisayarınıza indirebilirsiniz.
          </p>

          <div className="space-y-4">
            <button
              type="button"
              onClick={handleExportFirestoreBackup}
              disabled={isExportingBackup}
              className="bg-brand-navy text-white px-10 py-5 text-[10px] uppercase tracking-[0.2em] font-black inline-flex items-center gap-3 hover:bg-brand-gold transition-all disabled:opacity-50 shadow-xl"
            >
              {isExportingBackup ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExportingBackup ? 'Yedek Hazırlanıyor...' : 'Tam Yedek İndir (.json)'}
            </button>

            {backupStatus && (
              <div
                className={cn(
                  'p-4 rounded-sm text-xs leading-relaxed border',
                  backupStatus.startsWith('Hata:')
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-brand-offwhite border-brand-navy/10 text-brand-navy/80'
                )}
              >
                {backupStatus}
              </div>
            )}
          </div>
        </div>

        {/* Cloudflare Auto-Deploy Card */}
        <div className="bg-white p-12 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <Globe className="w-6 h-6 text-brand-gold" />
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">
              Otomatik Yayınlama (Cloudflare Deploy)
            </h3>
          </div>

          <p className="text-xs text-brand-navy/70 leading-relaxed">
            Canlı sitedeki statik sayfaları, blog yazılarını ve SEO/sitemap çıktılarını güncellemek için Cloudflare Workers derleme tetikleyicisini manuel olarak çalıştırabilirsiniz.
          </p>

          <div className="space-y-4">
            <button
              type="button"
              onClick={handleManualDeployTrigger}
              disabled={isTriggeringDeploy}
              className="bg-brand-navy text-white px-10 py-5 text-[10px] uppercase tracking-[0.2em] font-black inline-flex items-center gap-3 hover:bg-brand-gold transition-all disabled:opacity-50 shadow-xl"
            >
              <RefreshCw className={cn('w-4 h-4', isTriggeringDeploy && 'animate-spin')} />
              {isTriggeringDeploy
                ? 'Deploy Tetikleniyor...'
                : 'Siteyi Şimdi Yeniden Derle (Deploy Tetikle)'}
            </button>

            {deployStatus && (
              <div
                className={cn(
                  'p-4 rounded-sm text-xs leading-relaxed border flex items-start gap-2.5',
                  deployStatus.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                )}
              >
                {deployStatus.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{deployStatus.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Sitemap XML Diagnostics Panel */}
        <div className="bg-white p-12 border border-brand-navy/5 rounded-sm shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-navy/5 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-brand-gold" />
                <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">
                  Sitemap XML Diagnostic Hub
                </h3>
              </div>
              <p className="text-[10px] text-brand-navy/40 uppercase tracking-widest font-bold">
                Real-Time Search Indexing Verification
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={fetchSitemapDiagnostics}
                disabled={sitemapLoading}
                className="bg-brand-navy hover:bg-brand-gold text-white px-5 py-3 text-[9px] uppercase tracking-widest font-black flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", sitemapLoading && "animate-spin")} />
                {sitemapLoading ? "Scanning..." : "Force Diagnostic Scan"}
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-offwhite text-brand-navy hover:bg-brand-navy hover:text-white px-5 py-3 text-[9px] uppercase tracking-widest font-black flex items-center gap-2 transition-all border border-brand-navy/5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View XML
              </a>
            </div>
          </div>

          {sitemapError && (
            <div className="bg-red-50 text-red-600 p-4 rounded-sm text-xs font-bold flex items-center gap-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Diagnostic Error: {sitemapError}</span>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-brand-offwhite p-6 border border-brand-navy/5 rounded-sm">
              <div className="text-2xl font-serif text-brand-navy font-bold">{sitemapUrls.length}</div>
              <div className="text-[9px] text-brand-navy/40 uppercase tracking-widest font-black mt-1">Sitemap Index URLs</div>
            </div>
            <div className="bg-brand-offwhite p-6 border border-brand-navy/5 rounded-sm">
              <div className="text-2xl font-serif text-brand-navy font-bold">
                {mergedPostsForSitemapCheck.filter(p => isPostPublished(p)).length}
              </div>
              <div className="text-[9px] text-brand-navy/40 uppercase tracking-widest font-black mt-1 font-bold">Published Articles</div>
            </div>
            <div className="bg-brand-offwhite p-6 border border-brand-navy/5 rounded-sm">
              <div className={`text-2xl font-serif font-bold ${sitemapUrls.length > 0 ? "text-green-600" : "text-amber-600"}`}>
                {sitemapUrls.length > 0 ? "Live & Active" : "Unscanned"}
              </div>
              <div className="text-[9px] text-brand-navy/40 uppercase tracking-widest font-black mt-1">Sitemap Status</div>
            </div>
          </div>

          {/* Live Status Table */}
          <div className="space-y-4">
            <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-navy/60">
              Live Blog Index Verification List
            </h4>
            <div className="border border-brand-navy/5 rounded-sm divide-y divide-brand-navy/5 overflow-hidden">
              {mergedPostsForSitemapCheck.slice(0, 10).map((post: any) => {
                const slug = getPostSlug(post);
                const sitemapLoc = `https://resenlegal.com/blog/${slug}/`;
                const isDraft = post.status === 'draft';
                const isScheduledFuture = isPostScheduledFuture(post);
                const isPublished = isPostPublished(post);
                const isRegistered = sitemapUrls.includes(sitemapLoc);

                return (
                  <div key={post.id} className="p-4 bg-white hover:bg-brand-offwhite/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-brand-navy">
                        {getPostTitle(post)}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[8px] font-mono opacity-40 uppercase">/{slug}</span>
                        {post.language && (
                          <span className="text-[8px] uppercase tracking-widest px-1 bg-brand-navy/5 text-brand-navy font-bold rounded">
                            {post.language}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {isDraft ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-1 bg-gray-100 text-gray-500 rounded-sm">
                          Draft
                        </span>
                      ) : isScheduledFuture ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-sm">
                          Scheduled
                        </span>
                      ) : (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-1 bg-green-50 text-green-700 rounded-sm">
                          Published
                        </span>
                      )}

                      {isDraft ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 text-gray-400 border border-dashed border-gray-200 rounded-sm flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Excluded (Draft)
                        </span>
                      ) : isScheduledFuture ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 text-indigo-500 border border-dashed border-indigo-200 rounded-sm flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Excluded (Scheduled)
                        </span>
                      ) : isRegistered ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 bg-green-50 text-green-600 border border-green-200 rounded-sm flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Sitemap Active
                        </span>
                      ) : (
                        <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-sm flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Pending Scan
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {mergedPostsForSitemapCheck.length === 0 && (
                <div className="p-8 text-center text-xs text-brand-navy/40 italic">
                  No blog articles found.
                </div>
              )}
            </div>
            {mergedPostsForSitemapCheck.length > 10 && (
              <div className="text-right text-[9px] uppercase tracking-widest font-bold text-brand-navy/40">
                Showing newest 10 of {mergedPostsForSitemapCheck.length} blog posts
              </div>
            )}
          </div>

          {/* Verification Explanation */}
          <div className="p-6 bg-brand-offwhite rounded-sm text-xs text-brand-navy/60 leading-relaxed space-y-2 border-l-2 border-brand-gold">
            <p className="font-bold text-brand-navy">
              💡 Sitemap Otomatik Güncelleme Bilgilendirmesi:
            </p>
            <p>
              Resen Legal altyapısında <strong>sitemap.xml</strong> dosyası statik değildir; tamamen dinamiktir ve her çağrıldığında gerçek zamanlı (real-time) olarak güncellenir.
            </p>
            <p>
              Yönetim panelinden eklediğiniz yeni blog yazıları, durumları <strong>"Yayınlandı" (Published)</strong> olduğu sürece sitemap içerisine anında eklenir. Google ve diğer arama motorları periyodik aralıklarla sitemap'inizi tarayarak yeni yazıları otomatik olarak dizine ekler.
            </p>
          </div>

          {/* Recent Sitemap Indexing Events Log */}
          <div className="space-y-4 pt-8 border-t border-brand-navy/5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-navy/60">
                  Recent Indexing Events Log (Last 10 Runs)
                </h4>
                <p className="text-[9px] text-brand-navy/40 uppercase tracking-wider font-bold">
                  Historical Record of Google Search & Bot Scans
                </p>
              </div>
              <button
                onClick={fetchSitemapLogs}
                disabled={sitemapLogsLoading}
                className="text-brand-navy hover:text-brand-gold text-[9px] uppercase tracking-widest font-black flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={cn("w-3 h-3", sitemapLogsLoading && "animate-spin")} />
                Refresh Logs
              </button>
            </div>

            {sitemapLogsLoading && sitemapLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-brand-navy/40 animate-pulse italic">
                Loading indexing events...
              </div>
            ) : sitemapLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-brand-navy/40 border border-brand-navy/5 border-dashed rounded-sm italic bg-brand-offwhite">
                No indexing events recorded yet. Perform a scan or fetch /sitemap.xml to populate logs.
              </div>
            ) : (
              <div className="border border-brand-navy/5 rounded-sm overflow-hidden">
                <div className="bg-brand-offwhite px-4 py-3 border-b border-brand-navy/5 grid grid-cols-12 gap-4 text-[9px] uppercase tracking-widest font-black text-brand-navy/40">
                  <div className="col-span-4">Timestamp</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-2">URLs Indexed</div>
                  <div className="col-span-4">Triggered By</div>
                </div>
                <div className="divide-y divide-brand-navy/5 bg-white">
                  {sitemapLogs.map((log) => {
                    const date = new Date(log.timestamp);
                    const formattedTime = isNaN(date.getTime())
                      ? "Unknown"
                      : date.toLocaleString("tr-TR", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: false,
                        });

                    return (
                      <div key={log.id} className="px-4 py-3 grid grid-cols-12 gap-4 items-center hover:bg-brand-offwhite/30 transition-colors">
                        <div className="col-span-4 text-xs font-mono text-brand-navy">
                          {formattedTime}
                        </div>
                        <div className="col-span-2">
                          {log.status === "success" ? (
                            <span className="text-[8px] uppercase tracking-widest font-black px-1.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-sm">
                              SUCCESS
                            </span>
                          ) : (
                            <span className="text-[8px] uppercase tracking-widest font-black px-1.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-sm">
                              FAILED
                            </span>
                          )}
                        </div>
                        <div className="col-span-2 text-xs font-serif font-bold text-brand-navy pl-1">
                          {log.urlsCount}
                        </div>
                        <div className="col-span-4 text-[10px] uppercase tracking-wider font-bold text-brand-navy/60">
                          {log.triggeredBy || "Unknown"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderStudio = () => {
    const isBilingual = studioMode === 'bilingual';
    const pane = activeStudioPane;
    const lang = activeStudioLang;

    const setActiveField = <K extends keyof StudioDraftPane>(
      field: K,
      value: StudioDraftPane[K]
    ) => {
      if (isBilingual) {
        updateBilingualPane(studioBilingualTab, { [field]: value } as Partial<StudioDraftPane>);
        return;
      }
      switch (field) {
        case 'rawText':
          setStudioRawText(value as string);
          break;
        case 'includeDisclaimer':
          setStudioIncludeDisclaimer(value as boolean);
          break;
        case 'formatted':
          setStudioFormatted(value as FormattedResenArticle | null);
          break;
        case 'title':
          setStudioTitle(value as string);
          break;
        case 'slug':
          setStudioSlug(value as string);
          break;
        case 'excerpt':
          setStudioExcerpt(value as string);
          break;
        case 'metaTitle':
          setStudioMetaTitle(value as string);
          break;
        case 'seoMeta':
          setStudioSeoMeta(value as string);
          break;
        case 'seoKeywords':
          setStudioSeoKeywords(value as string);
          break;
        case 'imageAlt':
          setStudioImageAlt(value as string);
          break;
        case 'htmlContent':
          setStudioHtmlContent(value as string);
          break;
        case 'linkFilterCategory':
          setStudioLinkFilterCategory(value as string);
          break;
        case 'selectedLinkIds':
          setStudioSelectedLinkIds(value as string[]);
          break;
      }
    };

    const previewHtml = buildResenPreviewHtml(pane.htmlContent, lang);
    const metaTitleLen = pane.metaTitle.trim().length;
    const seoMetaLen = pane.seoMeta.trim().length;
    const slugLen = pane.slug.trim().length;

    const seoChecks = pane.formatted
      ? [
          {
            label: 'Meta Başlık',
            detail: `${metaTitleLen} krk`,
            pass: metaTitleLen >= 35 && metaTitleLen <= 60,
          },
          {
            label: 'Meta Açıklama',
            detail: `${seoMetaLen} krk`,
            pass: seoMetaLen >= 130 && seoMetaLen <= 160,
          },
          {
            label: 'Slug',
            detail: `${slugLen} krk`,
            pass: slugLen > 0 && slugLen <= 75,
          },
          {
            label: 'İçerik Derinliği',
            detail: `${pane.formatted.stats.h2Count} H2 · ${pane.formatted.stats.wordCount} klm`,
            pass: pane.formatted.stats.h2Count >= 3 && pane.formatted.stats.wordCount >= 700,
          },
          {
            label: 'Yapı',
            detail: `${pane.formatted.stats.listCount} liste · ${pane.formatted.stats.boxCount} kutu`,
            pass: pane.formatted.stats.listCount > 0 || pane.formatted.stats.boxCount > 0,
          },
        ]
      : [];

    const activeCoverPreview = studioImage.trim() || DEFAULT_BLOG_COVER;

    // Bilingual readiness helpers
    const isPaneComplete = (p: StudioDraftPane) => {
      const cleaned = generateSlug(p.slug.trim() || p.title.trim());
      return Boolean(p.title.trim() && cleaned && !/^\d+$/.test(cleaned) && p.htmlContent.trim());
    };
    const trComplete = isPaneComplete(studioBilingualPanes.tr);
    const enComplete = isPaneComplete(studioBilingualPanes.en);
    const trCleanSlug = generateSlug(
      studioBilingualPanes.tr.slug.trim() || studioBilingualPanes.tr.title.trim()
    );
    const enCleanSlug = generateSlug(
      studioBilingualPanes.en.slug.trim() || studioBilingualPanes.en.title.trim()
    );
    const hasDuplicateBilingualSlug = Boolean(
      trCleanSlug && enCleanSlug && trCleanSlug.toLowerCase() === enCleanSlug.toLowerCase()
    );
    const bilingualBothReady = trComplete && enComplete && !hasDuplicateBilingualSlug;

    const activeTranslationState = isBilingual ? studioTranslationByTab[studioBilingualTab] : null;
    const activeDirectionLabel = studioBilingualTab === 'tr' ? 'TR → EN' : 'EN → TR';

    return (
      <div className="space-y-8">
        {/* Top Intro Banner + Mode Toggle */}
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-brand-gold" />
                <h3 className="text-sm uppercase tracking-[0.28em] font-black text-brand-navy">
                  Makale Stüdyosu
                </h3>
              </div>
              <p className="text-xs text-brand-navy/60 leading-relaxed">
                Düz metin, Word/Docs çıktısı veya Markdown yapıştırın; kelimeleri değiştirmeden tek tıkla Resen Legal formatına ve SEO alanlarına dönüştürün.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="tablist"
                aria-label="Yayınlama modu"
                className="inline-flex p-1 bg-brand-offwhite border border-brand-navy/10 rounded-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isBilingual}
                  onClick={() => handleSwitchStudioMode('single')}
                  className={cn(
                    'px-4 py-2 text-[10px] uppercase tracking-[0.18em] font-black rounded-sm transition-all',
                    !isBilingual
                      ? 'bg-brand-navy text-white shadow-sm'
                      : 'text-brand-navy/60 hover:text-brand-navy'
                  )}
                >
                  Tek Dil
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isBilingual}
                  onClick={() => handleSwitchStudioMode('bilingual')}
                  className={cn(
                    'px-4 py-2 text-[10px] uppercase tracking-[0.18em] font-black rounded-sm transition-all flex items-center gap-1.5',
                    isBilingual
                      ? 'bg-brand-navy text-white shadow-sm'
                      : 'text-brand-navy/60 hover:text-brand-navy'
                  )}
                >
                  <Languages className="w-3.5 h-3.5 text-brand-gold" />
                  Hem TR Hem EN (Çift Dil)
                </button>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#f6f8f6] border border-emerald-600/20 rounded-sm text-[10px] uppercase tracking-widest font-bold text-brand-navy">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                100% İstemci Taraflı · Sıfır API
              </div>
            </div>
          </div>

          {/* Bilingual Shared Metadata & TR/EN Sub-Tabs */}
          {isBilingual && (
            <div className="pt-6 border-t border-brand-navy/10 space-y-6">
              {/* Shared Metadata Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-4 space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Ortak Kategori
                  </label>
                  <select
                    value={studioCategory}
                    onChange={(e) => setStudioCategory(e.target.value)}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                  >
                    {studioCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryTranslation(cat, studioBilingualTab, studioServicesList)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4 space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Ortak Yazar
                  </label>
                  <select
                    value={studioAuthorId}
                    onChange={(e) => setStudioAuthorId(e.target.value)}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                  >
                    {studioAuthorOptions.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4 space-y-1.5">
                  <label
                    htmlFor="studio-bilingual-date"
                    className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50"
                  >
                    Yayın Tarihi
                  </label>
                  <input
                    id="studio-bilingual-date"
                    type="date"
                    value={studioDate}
                    onChange={(e) => setStudioDate(e.target.value)}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>

                <div className="md:col-span-3 lg:col-span-12 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="studio-bilingual-cover-url"
                      className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50"
                    >
                      Ortak Kapak Görseli URL (Değiştirmezseniz varsayılan kullanılır)
                    </label>
                    {studioImage !== DEFAULT_BLOG_COVER && (
                      <button
                        type="button"
                        onClick={() => setStudioImage(DEFAULT_BLOG_COVER)}
                        className="text-[10px] uppercase tracking-wider font-bold text-brand-gold hover:text-brand-navy transition-colors shrink-0"
                      >
                        Varsayılan
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={activeCoverPreview}
                      alt="Kapak görseli önizleme"
                      className="w-12 h-9 object-cover rounded-sm shrink-0 border border-brand-navy/10 bg-brand-offwhite"
                    />
                    <input
                      id="studio-bilingual-cover-url"
                      type="url"
                      value={studioImage}
                      onChange={(e) => setStudioImage(e.target.value)}
                      placeholder={DEFAULT_BLOG_COVER}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2 text-xs font-mono text-brand-navy focus:border-brand-gold outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* TR / EN Sub-Tabs with Completion Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['tr', 'en'] as const).map((tabKey) => {
                  const isActive = studioBilingualTab === tabKey;
                  const tabPane = studioBilingualPanes[tabKey];
                  const isReady = tabKey === 'tr' ? trComplete : enComplete;
                  const slugPreview = generateSlug(tabPane.slug.trim() || tabPane.title.trim());

                  return (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => handleSwitchStudioBilingualTab(tabKey)}
                      className={cn(
                        'p-4 rounded-sm border text-left transition-all flex items-center justify-between gap-3',
                        isActive
                          ? 'bg-brand-navy text-white border-brand-navy shadow-md'
                          : 'bg-brand-offwhite/70 text-brand-navy border-brand-navy/10 hover:border-brand-gold/60'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-sm text-[9px] uppercase tracking-widest font-black',
                              isActive
                                ? 'bg-brand-gold text-white'
                                : 'bg-white border border-brand-navy/10 text-brand-navy'
                            )}
                          >
                            {tabKey.toUpperCase()}
                          </span>
                          <span className="text-xs font-bold tracking-wide">
                            {tabKey === 'tr' ? 'Türkçe Makale' : 'English Article'}
                          </span>
                        </div>
                        <p
                          className={cn(
                            'text-[11px] truncate mt-1.5',
                            isActive ? 'text-white/70' : 'text-brand-navy/55'
                          )}
                        >
                          {tabPane.title.trim()
                            ? `${tabPane.title.trim()}${slugPreview ? ` · /blog/${slugPreview}/` : ''}`
                            : tabKey === 'tr'
                            ? 'Henüz TR içerik formatlanmadı'
                            : 'EN article not formatted yet'}
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        {isReady ? (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[9px] uppercase tracking-wider font-black',
                              isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            )}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Hazır
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[9px] uppercase tracking-wider font-bold',
                              isActive
                                ? 'bg-white/10 text-white/70 border border-white/15'
                                : 'bg-white text-brand-navy/50 border border-brand-navy/10'
                            )}
                          >
                            Bekliyor
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Input (+ Legal Translation Assistant in Bilingual Mode) */}
          <div className="xl:col-span-5 space-y-6">
            <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
              {/* Single-mode selectors row */}
              {!isBilingual ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                      Dil
                    </label>
                    <select
                      value={studioLang}
                      onChange={(e) => setStudioLang(e.target.value as 'tr' | 'en')}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                    >
                      <option value="tr">TR (Türkçe)</option>
                      <option value="en">EN (English)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                      Kategori
                    </label>
                    <select
                      value={studioCategory}
                      onChange={(e) => setStudioCategory(e.target.value)}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                    >
                      {studioCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {getCategoryTranslation(cat, studioLang, studioServicesList)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                      Yazar
                    </label>
                    <select
                      value={studioAuthorId}
                      onChange={(e) => setStudioAuthorId(e.target.value)}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                    >
                      {studioAuthorOptions.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="studio-single-date"
                      className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50"
                    >
                      Yayın Tarihi
                    </label>
                    <input
                      id="studio-single-date"
                      type="date"
                      value={studioDate}
                      onChange={(e) => setStudioDate(e.target.value)}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between border-b border-brand-navy/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-brand-gold" />
                    <span className="text-xs uppercase tracking-[0.2em] font-black text-brand-navy">
                      {lang === 'tr' ? 'TR — Türkçe Ham Metin' : 'EN — English Raw Draft'}
                    </span>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest font-bold text-brand-navy/45">
                    {getCategoryTranslation(studioCategory, lang, studioServicesList)}
                  </span>
                </div>
              )}

              {/* Raw Textarea */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="studio-raw-text"
                    className="text-[10px] uppercase tracking-widest font-black text-brand-navy/60"
                  >
                    {isBilingual
                      ? lang === 'tr'
                        ? 'Türkçe Ham Metni Buraya Yapıştırın'
                        : 'Paste English Article Markdown / Plain Text Here'
                      : 'Ham Metni Buraya Yapıştırın'}
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      ref={studioFileInputRef}
                      type="file"
                      accept=".docx,.md,.markdown,.html,.htm,.txt"
                      onChange={handleStudioFileImport}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={studioImportingFile}
                      onClick={() => studioFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-brand-offwhite hover:bg-brand-navy hover:text-white text-brand-navy border border-brand-navy/15 rounded-sm text-[10px] font-bold tracking-wide transition-colors disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5 text-brand-gold" />
                      {studioImportingFile
                        ? 'Yükleniyor...'
                        : 'Dosyadan Yükle (.docx / .md / .html / .txt)'}
                    </button>
                    {pane.rawText && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveField('rawText', '');
                          if (!isBilingual) {
                            setStudioImage(DEFAULT_BLOG_COVER);
                            setStudioDate(getTodayDateString());
                          }
                          setStudioFeedback(null);
                        }}
                        className="text-[10px] uppercase tracking-wider font-bold text-brand-navy/40 hover:text-red-600 transition-colors"
                      >
                        Temizle
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  id="studio-raw-text"
                  rows={16}
                  value={pane.rawText}
                  onChange={(e) => setActiveField('rawText', e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? `The first line is extracted as the article title.\n\nExample:\nBlue Card (Law No. 5901): Rights & Application Guide\n\nPaste your English legal draft or translated Markdown directly here.\n\n## Who Is Eligible?\n- Former Turkish citizens by birth who renounced with permission\n- Descendants up to the third degree\n\nCritical Warning: Incomplete consular filings are returned.\nPractical Advice: Book consular appointments in advance.`
                      : `İlk satır makale başlığı olarak alınır.\n\nÖrnek:\nMavi Kart Nedir? Başvuru Süreci ve Haklar\n\nGiriş paragrafınızı doğrudan buraya yapıştırabilirsiniz.\n\n## Mavi Kart Kimlere Verilir?\n- Doğumla Türk vatandaşı olup çıkma izniyle vatandaşlıktan ayrılanlar\n- Altsoyları (3. dereceye kadar)\n\nKritik Uyarı: Eksik belgeyle yapılan başvurular iade edilir.\nPratik Tavsiye: Başvuru öncesi konsolosluk randevusunu erkenden alın.`
                  }
                  className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm p-4 text-xs leading-relaxed text-brand-navy placeholder:text-brand-navy/35 focus:border-brand-gold outline-none resize-y font-sans"
                />
              </div>

              {/* Single-mode Optional Cover Image URL Input (preserved 100%) */}
              {!isBilingual && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="studio-cover-url"
                      className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/55"
                    >
                      Kapak Görseli URL (Değiştirmezseniz varsayılan kullanılır)
                    </label>
                    {studioImage !== DEFAULT_BLOG_COVER && (
                      <button
                        type="button"
                        onClick={() => setStudioImage(DEFAULT_BLOG_COVER)}
                        className="text-[10px] uppercase tracking-wider font-bold text-brand-gold hover:text-brand-navy transition-colors shrink-0"
                      >
                        Varsayılan
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={activeCoverPreview}
                      alt="Kapak görseli önizleme"
                      className="w-12 h-9 object-cover rounded-sm shrink-0 border border-brand-navy/10 bg-brand-offwhite"
                    />
                    <input
                      id="studio-cover-url"
                      type="url"
                      value={studioImage}
                      onChange={(e) => setStudioImage(e.target.value)}
                      placeholder={DEFAULT_BLOG_COVER}
                      className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2 text-xs font-mono text-brand-navy focus:border-brand-gold outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Default Legal Disclaimer Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={pane.includeDisclaimer}
                  onChange={(e) => setActiveField('includeDisclaimer', e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-brand-navy rounded-sm cursor-pointer shrink-0"
                />
                <span className="text-xs text-brand-navy/75 leading-relaxed">
                  {lang === 'en'
                    ? 'Sonunda yoksa standart İngilizce Disclaimer bölümünü ekle'
                    : 'Sonunda yoksa standart yasal Uyarı bölümünü ekle'}
                </span>
              </label>

              {/* Primary Format Button */}
              <button
                type="button"
                onClick={handleFormatStudioArticle}
                className="w-full bg-brand-navy hover:bg-brand-gold text-white py-4 px-6 text-[10px] uppercase tracking-[0.22em] font-black flex items-center justify-center gap-2.5 transition-all shadow-lg rounded-sm"
              >
                <Wand2 className="w-4 h-4" />
                Resen Formatına Çevir &amp; SEO Hazırla
              </button>
            </div>

            {/* Zero-API Legal Translation Assistant Card (Bilingual Mode) */}
            {isBilingual && (
              <div className="bg-white p-6 border border-brand-gold/30 rounded-sm shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-brand-navy/5 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Languages className="w-4 h-4 text-brand-gold shrink-0" />
                      <h4 className="text-xs uppercase tracking-[0.2em] font-black text-brand-navy">
                        Hukuki Çeviri Asistanı (TR ↔ EN — API&apos;siz)
                      </h4>
                    </div>
                    <p className="text-[11px] text-brand-navy/60 leading-relaxed">
                      Aktif sekmedeki metni 2.072 terimlik resmi hukuk sözlüğünde tarar; yalnızca metinde geçen terimlerle Resen Legal çeviri promptunu üretip panoya kopyalar.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateTranslationPrompt}
                  className="w-full bg-[#FDFCFB] hover:bg-brand-navy text-brand-navy hover:text-white border border-brand-navy/20 hover:border-brand-navy py-3.5 px-4 text-[10px] uppercase tracking-[0.18em] font-black flex items-center justify-center gap-2 transition-all rounded-sm"
                >
                  <Copy className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  Hukuki Çeviri Promptu Oluştur &amp; Kopyala ({activeDirectionLabel})
                </button>

                {activeTranslationState && (
                  <div className="space-y-3 pt-1">
                    {/* Status & Matched Count */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#f6f8f6] border border-emerald-600/20 rounded-sm text-[10px] font-bold text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          {activeTranslationState.matchedTerms.length} resmi hukuki terim eşleşti
                        </span>
                      </div>
                      {activeTranslationState.copied && (
                        <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider">
                          Panoya Kopyalandı
                        </span>
                      )}
                    </div>

                    {/* Matched TR <-> EN Pills */}
                    {activeTranslationState.matchedTerms.length > 0 ? (
                      <div className="max-h-40 overflow-y-auto flex flex-wrap gap-1.5 p-2.5 bg-brand-offwhite/80 border border-brand-navy/5 rounded-sm">
                        {activeTranslationState.matchedTerms.map((term, idx) => (
                          <span
                            key={`${term.tr}-${term.en}-${idx}`}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-brand-navy/10 rounded-sm text-[10px] text-brand-navy"
                          >
                            <span className="font-semibold">{term.tr}</span>
                            <span className="text-brand-gold font-bold">↔</span>
                            <span className="text-brand-navy/75">{term.en}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-brand-navy/50 italic">
                        Metinde sözlükle birebir eşleşen özel terim bulunmadı; standart Resen Legal hukuk çeviri promptu hazırlandı.
                      </p>
                    )}

                    {/* Collapsible Read-Only Prompt Preview */}
                    <div className="border border-brand-navy/10 rounded-sm overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-2 bg-brand-offwhite/80">
                        <button
                          type="button"
                          onClick={() =>
                            setStudioTranslationByTab((prev) => {
                              const current = prev[studioBilingualTab];
                              if (!current) return prev;
                              return {
                                ...prev,
                                [studioBilingualTab]: {
                                  ...current,
                                  showPrompt: !current.showPrompt,
                                },
                              };
                            })
                          }
                          className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-brand-navy hover:text-brand-gold transition-colors"
                        >
                          {activeTranslationState.showPrompt ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                          {activeTranslationState.showPrompt
                            ? 'Prompt Önizlemesini Gizle'
                            : 'Prompt Önizlemesini Göster'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await copyTextToClipboardSafe(activeTranslationState.prompt);
                            if (ok) {
                              setStudioTranslationByTab((prev) => {
                                const current = prev[studioBilingualTab];
                                if (!current) return prev;
                                return {
                                  ...prev,
                                  [studioBilingualTab]: { ...current, copied: true },
                                };
                              });
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-brand-gold hover:text-brand-navy transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          Kopyala
                        </button>
                      </div>

                      {activeTranslationState.showPrompt && (
                        <textarea
                          readOnly
                          rows={10}
                          value={activeTranslationState.prompt}
                          className="w-full p-3 text-[11px] font-mono leading-relaxed text-brand-navy/85 bg-white border-t border-brand-navy/10 outline-none resize-y"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Result & Live Preview */}
          <div className="xl:col-span-7 space-y-6">
            {/* Format Stats Counters */}
            <div className="bg-white p-5 border border-brand-navy/5 rounded-sm shadow-sm flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40 mr-2">
                {isBilingual ? `Format Özeti (${lang.toUpperCase()}):` : 'Format Özeti:'}
              </span>
              {[
                { label: 'H2', value: pane.formatted?.stats.h2Count ?? 0 },
                { label: 'H3', value: pane.formatted?.stats.h3Count ?? 0 },
                { label: 'Liste', value: pane.formatted?.stats.listCount ?? 0 },
                { label: 'Kutu', value: pane.formatted?.stats.boxCount ?? 0 },
                { label: 'Tablo', value: pane.formatted?.stats.tableCount ?? 0 },
                { label: 'Kelime', value: pane.formatted?.stats.wordCount ?? 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="px-3 py-1.5 bg-brand-offwhite border border-brand-navy/10 rounded-sm flex items-center gap-1.5"
                >
                  <span className="text-[9px] uppercase tracking-widest font-bold text-brand-navy/50">
                    {stat.label}
                  </span>
                  <span className="text-xs font-serif font-bold text-brand-navy">{stat.value}</span>
                </div>
              ))}
            </div>

            {/* Editable Auto-Filled SEO Card */}
            <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-brand-navy/5 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <h4 className="text-xs uppercase tracking-[0.25em] font-black text-brand-navy">
                    Otomatik SEO &amp; Meta Alanları{isBilingual ? ` (${lang.toUpperCase()})` : ''}
                  </h4>
                </div>
                <span className="text-[9px] uppercase tracking-widest font-bold text-brand-navy/40">
                  Düzenlenebilir
                </span>
              </div>

              {/* Live 5-Point SEO Checklist Bar */}
              {seoChecks.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-1">
                  {seoChecks.map((check) => (
                    <div
                      key={check.label}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[10px] font-medium',
                        check.pass
                          ? 'bg-emerald-50/90 border-emerald-200/80 text-emerald-800'
                          : 'bg-amber-50/90 border-amber-200/80 text-amber-800'
                      )}
                    >
                      {check.pass ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                      )}
                      <span className="font-bold">{check.label}</span>
                      <span className="opacity-75 font-mono text-[9px]">({check.detail})</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Live Zero-API Legal Terminology Audit Card */}
              {studioActiveAuditText.trim().length > 0 && (
                <div className="bg-brand-offwhite/70 border border-brand-navy/10 rounded-sm p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Languages className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                      <span className="text-[10px] uppercase tracking-[0.18em] font-black text-brand-navy">
                        Resmi Hukuk Terminolojisi Kontrolü
                      </span>
                      <span className="text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 bg-white border border-brand-navy/10 text-brand-navy/60 rounded-sm">
                        {lang.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {studioTerminologyAudit.suggestions.length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-amber-50 border border-amber-200/90 text-amber-800 text-[10px] font-bold">
                          <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                          {studioTerminologyAudit.suggestions.length} öneri
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          studioTerminologyAudit.matchedTerms.length > 0 &&
                          setStudioAuditExpanded((prev) => !prev)
                        }
                        disabled={studioTerminologyAudit.matchedTerms.length === 0}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[10px] font-bold transition-colors',
                          studioTerminologyAudit.matchedTerms.length > 0
                            ? 'bg-emerald-50/90 border-emerald-200/80 text-emerald-800 hover:bg-emerald-100/80 cursor-pointer'
                            : 'bg-white border-brand-navy/10 text-brand-navy/50 cursor-default'
                        )}
                      >
                        <CheckCircle2
                          className={cn(
                            'w-3 h-3 shrink-0',
                            studioTerminologyAudit.matchedTerms.length > 0
                              ? 'text-emerald-600'
                              : 'text-brand-navy/35'
                          )}
                        />
                        <span>{studioTerminologyAudit.matchedTerms.length} resmi terim doğrulandı</span>
                        {studioTerminologyAudit.matchedTerms.length > 0 &&
                          (studioAuditExpanded ? (
                            <ChevronUp className="w-3 h-3 opacity-70" />
                          ) : (
                            <ChevronDown className="w-3 h-3 opacity-70" />
                          ))}
                      </button>
                    </div>
                  </div>

                  {studioAuditExpanded && studioTerminologyAudit.matchedTerms.length > 0 && (
                    <div className="pt-2 border-t border-brand-navy/10 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                      {studioTerminologyAudit.matchedTerms.map((term, idx) => (
                        <span
                          key={`${term.tr}-${term.en}-${idx}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-emerald-200/80 rounded-sm text-[10px] text-brand-navy/85"
                        >
                          <span className="font-semibold text-brand-navy">
                            {lang === 'tr' ? term.tr : term.en}
                          </span>
                          <span className="text-brand-gold font-bold">↔</span>
                          <span className="text-brand-navy/65">
                            {lang === 'tr' ? term.en : term.tr}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {studioTerminologyAudit.suggestions.length > 0 && (
                    <div className="bg-amber-50/90 border border-amber-200/90 rounded-sm p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-black text-amber-900">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Resen Legal Terminoloji Önerileri</span>
                        </div>
                        {pane.htmlContent.trim() && studioPreviewMode !== 'edit' && (
                          <button
                            type="button"
                            onClick={() => handleSetStudioPreviewMode('edit')}
                            className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-black text-amber-900 hover:text-brand-navy underline underline-offset-4"
                          >
                            <Edit2 className="w-2.5 h-2.5" />
                            Doğrudan Düzenle&apos;ye Geç
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {studioTerminologyAudit.suggestions.map((item, idx) => (
                          <div
                            key={`${item.found}-${item.preferred}-${idx}`}
                            className="bg-white/85 border border-amber-200/70 rounded-sm px-2.5 py-2 text-[11px] space-y-0.5"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded-sm bg-amber-100/90 text-amber-900 font-semibold line-through decoration-amber-700/60">
                                {item.found}
                              </span>
                              <span className="text-brand-navy/40 font-bold">→</span>
                              <span className="px-1.5 py-0.5 rounded-sm bg-emerald-50 border border-emerald-200/80 text-emerald-900 font-bold">
                                {item.preferred}
                              </span>
                            </div>
                            <p className="text-[10px] text-brand-navy/65 leading-snug">
                              {item.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={pane.title}
                    onChange={(e) => setActiveField('title', e.target.value)}
                    placeholder={lang === 'en' ? 'Article title...' : 'Makale başlığı...'}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs font-bold text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={pane.slug}
                    onChange={(e) => setActiveField('slug', e.target.value)}
                    placeholder={lang === 'en' ? 'english-url-slug' : 'url-slug-ornegi'}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs font-mono text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Görsel Alt Metni
                  </label>
                  <input
                    type="text"
                    value={pane.imageAlt}
                    onChange={(e) => setActiveField('imageAlt', e.target.value)}
                    placeholder={lang === 'en' ? 'Cover image alt text...' : 'Görsel açıklaması...'}
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                      Meta Başlık
                    </label>
                    <span
                      className={cn(
                        'text-[10px] font-mono font-bold',
                        metaTitleLen > 60 ? 'text-red-600' : 'text-emerald-700'
                      )}
                    >
                      {metaTitleLen}/60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={pane.metaTitle}
                    onChange={(e) => setActiveField('metaTitle', e.target.value)}
                    placeholder="Arama sonuçları için kısa başlık (<= 60 karakter)"
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs font-medium text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                      Meta Açıklama
                    </label>
                    <span
                      className={cn(
                        'text-[10px] font-mono font-bold',
                        seoMetaLen > 155 ? 'text-red-600' : 'text-emerald-700'
                      )}
                    >
                      {seoMetaLen}/155
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={pane.seoMeta}
                    onChange={(e) => setActiveField('seoMeta', e.target.value)}
                    placeholder="Google arama özeti (145-155 karakter)..."
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs text-brand-navy focus:border-brand-gold outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Özet
                  </label>
                  <textarea
                    rows={2}
                    value={pane.excerpt}
                    onChange={(e) => setActiveField('excerpt', e.target.value)}
                    placeholder="Makale kartı özeti..."
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs text-brand-navy focus:border-brand-gold outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/50">
                    Anahtar Kelimeler
                  </label>
                  <input
                    type="text"
                    value={pane.seoKeywords}
                    onChange={(e) => setActiveField('seoKeywords', e.target.value)}
                    placeholder="virgülle ayrılmış anahtar kelimeler..."
                    className="w-full bg-brand-offwhite border border-brand-navy/10 rounded-sm px-3.5 py-2.5 text-xs text-brand-navy focus:border-brand-gold outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Category-Based Internal Link Suggestions Card */}
            <div className="bg-white p-6 border border-brand-navy/5 rounded-sm shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-navy/5 pb-3">
                <div className="flex items-center gap-2.5">
                  <ExternalLink className="w-4 h-4 text-brand-gold shrink-0" />
                  <h4 className="text-xs uppercase tracking-[0.22em] font-black text-brand-navy">
                    Kategoriye Özel İç Link Önerileri
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="İç link kategori filtresi"
                    value={pane.linkFilterCategory}
                    onChange={(e) => setActiveField('linkFilterCategory', e.target.value)}
                    className="bg-brand-offwhite border border-brand-navy/10 rounded-sm px-2.5 py-1.5 text-[11px] font-bold text-brand-navy focus:border-brand-gold outline-none max-w-[220px]"
                  >
                    <option value="ALL">Tüm Kategoriler</option>
                    {studioCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryTranslation(cat, lang, studioServicesList)}
                      </option>
                    ))}
                  </select>
                  <span className="px-2 py-1 bg-brand-navy/5 border border-brand-navy/10 rounded-sm text-[9px] uppercase tracking-widest font-black text-brand-navy shrink-0">
                    {lang.toUpperCase()}
                  </span>
                </div>
              </div>

              {studioInternalLinkSuggestions.length > 0 ? (
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {studioInternalLinkSuggestions.map((item) => {
                    const isChecked = pane.selectedLinkIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={cn(
                          'flex items-start gap-3 p-2.5 rounded-sm border cursor-pointer transition-colors',
                          isChecked
                            ? 'bg-[#f6f8f6] border-emerald-600/30'
                            : 'bg-brand-offwhite/60 border-brand-navy/5 hover:border-brand-navy/15'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleStudioLink(item.id)}
                          className="mt-0.5 w-3.5 h-3.5 accent-brand-navy rounded-sm cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-medium text-brand-navy leading-snug">
                              {item.label}
                            </span>
                            <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 bg-white border border-brand-navy/10 text-brand-gold rounded-sm shrink-0">
                              {item.badge}
                            </span>
                            {pane.linkFilterCategory === 'ALL' && (
                              <span className="text-[9px] font-medium px-1.5 py-0.5 bg-brand-navy/5 text-brand-navy/65 rounded-sm shrink-0">
                                {item.categoryLabel}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-brand-navy/45 truncate mt-0.5">
                            {item.href}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-brand-navy/45 italic">
                  Seçili kategori ve dilde yayınlanmış başka makale veya hizmet bulunamadı.
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-[10px] text-brand-navy/50">
                  {pane.selectedLinkIds.length} link seçildi (Uyarı bölümünden hemen önce eklenir)
                </span>
                <button
                  type="button"
                  onClick={handleInsertStudioInternalLinks}
                  disabled={!pane.htmlContent.trim() || studioAllInternalLinkCandidates.length === 0}
                  className="px-4 py-2.5 bg-brand-navy hover:bg-brand-gold text-white text-[10px] uppercase tracking-[0.18em] font-black rounded-sm transition-all disabled:opacity-40"
                >
                  Seçilen İç Linkleri Yazıya Ekle
                </button>
              </div>
            </div>

            {/* Live Resen Legal Article Preview / Direct Visual Editor */}
            <div className="bg-[#FDFCFB] border border-brand-navy/10 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-white px-6 py-4 border-b border-brand-navy/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {studioPreviewMode === 'edit' ? (
                    <Edit2 className="w-4 h-4 text-brand-gold" />
                  ) : (
                    <Eye className="w-4 h-4 text-brand-gold" />
                  )}
                  <h4 className="text-xs uppercase tracking-[0.25em] font-black text-brand-navy">
                    Canlı Resen Legal Önizleme{isBilingual ? ` (${lang.toUpperCase()})` : ''}
                  </h4>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    lang={lang === 'tr' ? 'tr' : 'en'}
                    className="hidden sm:inline text-[10px] uppercase tracking-widest font-bold text-brand-gold"
                  >
                    {getCategoryTranslation(studioCategory, lang, studioServicesList)}
                  </span>

                  <div
                    role="tablist"
                    aria-label="Önizleme ve Doğrudan Düzenleme Modu"
                    className="inline-flex items-center p-0.5 bg-brand-offwhite border border-brand-navy/10 rounded-sm"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioPreviewMode === 'preview'}
                      onClick={() => handleSetStudioPreviewMode('preview')}
                      className={cn(
                        'px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] font-black rounded-sm transition-all inline-flex items-center gap-1.5',
                        studioPreviewMode === 'preview'
                          ? 'bg-brand-navy text-white shadow-sm'
                          : 'text-brand-navy/60 hover:text-brand-navy'
                      )}
                    >
                      <Eye className="w-3 h-3" />
                      Önizleme
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioPreviewMode === 'edit'}
                      disabled={!pane.htmlContent.trim()}
                      onClick={() => handleSetStudioPreviewMode('edit')}
                      className={cn(
                        'px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] font-black rounded-sm transition-all inline-flex items-center gap-1.5 disabled:opacity-40',
                        studioPreviewMode === 'edit'
                          ? 'bg-brand-gold text-white shadow-sm'
                          : 'text-brand-navy/60 hover:text-brand-navy'
                      )}
                    >
                      <Edit2 className="w-3 h-3" />
                      Doğrudan Düzenle
                    </button>
                  </div>
                </div>
              </div>

              {studioPreviewMode === 'edit' && (
                <div className="bg-amber-50/80 border-b border-brand-gold/30 px-6 py-2.5 flex items-center gap-2 text-[11px] text-brand-navy/85">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                  <span>
                    Düzenleme modu açık: Metin, başlık, tablo veya kutulara tıklayıp doğrudan düzeltebilirsiniz.
                  </span>
                </div>
              )}

              <div className="p-8 max-h-[540px] overflow-y-auto">
                {pane.title || previewHtml ? (
                  <article lang={lang === 'tr' ? 'tr' : 'en'} className="max-w-none">
                    {pane.title && (
                      <div className="mb-6 pb-5 border-b border-brand-navy/10">
                        <div className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-gold mb-2">
                          {getCategoryTranslation(studioCategory, lang, studioServicesList)}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-serif text-brand-navy leading-snug">
                          {pane.title}
                        </h1>
                      </div>
                    )}
                    {studioPreviewMode === 'edit' ? (
                      <div
                        ref={studioVisualEditorRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={() => syncStudioVisualEditor()}
                        onBlur={() => syncStudioVisualEditor()}
                        className={cn(
                          'text-brand-navy/85 outline-none focus:ring-1 focus:ring-brand-gold/40 rounded-sm p-2 -m-2 transition-shadow',
                          '[&_h2]:font-serif [&_h2]:text-[22px] [&_h2]:text-brand-navy [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-brand-gold/30',
                          '[&_h3]:font-serif [&_h3]:text-[18px] [&_h3]:text-brand-navy [&_h3]:mt-6 [&_h3]:mb-2',
                          '[&_p]:text-[15px] [&_p]:leading-[1.8] [&_p]:text-brand-navy/85 [&_p]:font-light [&_p]:mb-4',
                          '[&_strong]:font-semibold [&_strong]:text-brand-navy',
                          '[&_a]:text-brand-navy [&_a]:underline [&_a]:decoration-brand-gold/70 [&_a]:underline-offset-4 hover:[&_a]:text-brand-gold',
                          '[&_ul]:space-y-2.5 [&_ul]:my-5 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:marker:text-brand-gold [&_ul_li]:text-[15px] [&_ul_li]:leading-[1.7] [&_ul_li]:font-light',
                          '[&_ol]:space-y-2.5 [&_ol]:my-5 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:marker:text-brand-gold [&_ol]:marker:font-semibold [&_ol_li]:text-[15px] [&_ol_li]:leading-[1.7] [&_ol_li]:font-light',
                          '[&_blockquote]:my-6 [&_blockquote]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-gold [&_blockquote]:italic [&_blockquote]:text-brand-navy/75',
                          '[&_table]:w-full [&_table]:my-6 [&_table]:border-collapse [&_table]:text-left [&_th]:bg-brand-navy [&_th]:text-white [&_th]:text-[11px] [&_th]:uppercase [&_th]:tracking-wider [&_th]:px-3.5 [&_th]:py-2.5 [&_td]:border-b [&_td]:border-brand-navy/10 [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:text-xs [&_td]:text-brand-navy/80'
                        )}
                      />
                    ) : (
                      <div
                        className={cn(
                          'text-brand-navy/85',
                          '[&_h2]:font-serif [&_h2]:text-[22px] [&_h2]:text-brand-navy [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-brand-gold/30',
                          '[&_h3]:font-serif [&_h3]:text-[18px] [&_h3]:text-brand-navy [&_h3]:mt-6 [&_h3]:mb-2',
                          '[&_p]:text-[15px] [&_p]:leading-[1.8] [&_p]:text-brand-navy/85 [&_p]:font-light [&_p]:mb-4',
                          '[&_strong]:font-semibold [&_strong]:text-brand-navy',
                          '[&_a]:text-brand-navy [&_a]:underline [&_a]:decoration-brand-gold/70 [&_a]:underline-offset-4 hover:[&_a]:text-brand-gold',
                          '[&_ul]:space-y-2.5 [&_ul]:my-5 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:marker:text-brand-gold [&_ul_li]:text-[15px] [&_ul_li]:leading-[1.7] [&_ul_li]:font-light',
                          '[&_ol]:space-y-2.5 [&_ol]:my-5 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:marker:text-brand-gold [&_ol]:marker:font-semibold [&_ol_li]:text-[15px] [&_ol_li]:leading-[1.7] [&_ol_li]:font-light',
                          '[&_blockquote]:my-6 [&_blockquote]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-gold [&_blockquote]:italic [&_blockquote]:text-brand-navy/75',
                          '[&_table]:w-full [&_table]:my-6 [&_table]:border-collapse [&_table]:text-left [&_th]:bg-brand-navy [&_th]:text-white [&_th]:text-[11px] [&_th]:uppercase [&_th]:tracking-wider [&_th]:px-3.5 [&_th]:py-2.5 [&_td]:border-b [&_td]:border-brand-navy/10 [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:text-xs [&_td]:text-brand-navy/80'
                        )}
                        dangerouslySetInnerHTML={{ __html: previewHtml }}
                      />
                    )}
                  </article>
                ) : (
                  <div className="py-16 text-center space-y-2">
                    <Sparkles className="w-6 h-6 text-brand-gold/50 mx-auto" />
                    <p className="text-xs text-brand-navy/45 italic">
                      Sol taraftan ham metni yapıştırıp &ldquo;Resen Formatına Çevir &amp; SEO Hazırla&rdquo; butonuna bastığınızda önizleme burada anında görünecektir.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Feedback Banner */}
            {studioFeedback && (
              <div
                className={cn(
                  'p-4 rounded-sm border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3',
                  studioFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                )}
              >
                <div className="flex items-center gap-2.5">
                  {studioFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  )}
                  <span>{studioFeedback.message}</span>
                </div>
                {studioFeedback.type === 'success' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('blog')}
                    className="text-[10px] uppercase tracking-widest font-black text-brand-navy hover:text-brand-gold underline underline-offset-4 shrink-0"
                  >
                    Blog Listesine Git
                  </button>
                )}
              </div>
            )}

            {/* Bottom Action Buttons */}
            {!isBilingual ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-4">
                <button
                  type="button"
                  disabled={studioSavingMode !== null || !studioHtmlContent.trim()}
                  onClick={() => handleStudioSave('draft')}
                  className="px-8 py-4 bg-white border border-brand-navy/20 hover:border-brand-navy text-brand-navy text-[10px] uppercase tracking-[0.2em] font-black flex items-center justify-center gap-2.5 transition-all disabled:opacity-40 rounded-sm"
                >
                  {studioSavingMode === 'draft' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {studioSavingMode === 'draft' ? 'Kaydediliyor...' : 'Taslak Olarak Kaydet'}
                </button>

                <button
                  type="button"
                  disabled={studioSavingMode !== null || !studioHtmlContent.trim()}
                  onClick={() => handleStudioSave('published')}
                  className="px-8 py-4 bg-brand-gold hover:bg-brand-navy text-white text-[10px] uppercase tracking-[0.2em] font-black flex items-center justify-center gap-2.5 transition-all disabled:opacity-40 shadow-xl rounded-sm"
                >
                  {studioSavingMode === 'published' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {studioSavingMode === 'published' ? 'Yayınlanıyor...' : 'Hemen Yayınla'}
                </button>
              </div>
            ) : (
              <div className="bg-white p-6 border border-brand-navy/10 rounded-sm shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 text-brand-navy/70">
                    <Link2 className="w-4 h-4 text-brand-gold shrink-0" />
                    <span className="font-semibold">
                      Çift Dil Bağlantısı:{' '}
                      <span className="font-mono text-brand-navy">
                        {trCleanSlug ? `/blog/${trCleanSlug}/` : 'TR slug bekleniyor'}
                      </span>{' '}
                      ↔{' '}
                      <span className="font-mono text-brand-navy">
                        {enCleanSlug ? `/blog/${enCleanSlug}/` : 'EN slug bekleniyor'}
                      </span>
                    </span>
                  </div>
                  {hasDuplicateBilingualSlug && (
                    <span className="text-[10px] font-bold text-red-600">
                      TR ve EN slug değerleri farklı olmalıdır!
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-4">
                  <button
                    type="button"
                    disabled={studioSavingMode !== null || !bilingualBothReady}
                    onClick={() => handleStudioBilingualSave('draft')}
                    className="px-7 py-4 bg-white border border-brand-navy/20 hover:border-brand-navy text-brand-navy text-[10px] uppercase tracking-[0.2em] font-black flex items-center justify-center gap-2.5 transition-all disabled:opacity-40 rounded-sm"
                  >
                    {studioSavingMode === 'draft' ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {studioSavingMode === 'draft'
                      ? 'Kaydediliyor...'
                      : 'İkisini de Taslak Olarak Kaydet'}
                  </button>

                  <button
                    type="button"
                    disabled={studioSavingMode !== null || !bilingualBothReady}
                    onClick={() => handleStudioBilingualSave('published')}
                    className="px-7 py-4 bg-brand-gold hover:bg-brand-navy text-white text-[10px] uppercase tracking-[0.2em] font-black flex items-center justify-center gap-2.5 transition-all disabled:opacity-40 shadow-xl rounded-sm"
                  >
                    {studioSavingMode === 'published' ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    {studioSavingMode === 'published'
                      ? 'Yayınlanıyor...'
                      : 'İkisini de Hemen Yayınla'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderServices = () => {
    const handleSaveService = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      const formData = new FormData(e.target as HTMLFormElement);
      const serviceData = {
        title: { en: formData.get('title_en'), tr: formData.get('title_tr') },
        description: { en: formData.get('desc_en'), tr: formData.get('desc_tr') },
        fullDescription: { en: formData.get('full_en'), tr: formData.get('full_tr') },
        icon: formData.get('icon'),
        expertise: formData.get('expertise')?.toString().split(',').map(s => s.trim()) || [],
        order: Number(formData.get('order')) || 0,
        relatedCategory: formData.get('relatedCategory')?.toString() || ''
      };

      try {
        if (editingService?.id) {
          await updateDoc(doc(db, 'services', editingService.id), serviceData);
          await logActivity('UPDATE', 'services', editingService.id);
        } else {
          const docRef = await addDoc(collection(db, 'services'), serviceData);
          await logActivity('CREATE', 'services', docRef.id);
        }
        setEditingService(null);
        setIsAddingService(false);
      } catch (err) {
        console.error("Save service failed:", err);
      } finally {
        setIsSubmitting(false);
      }
    };

    const deleteService = async (id: string) => {
      if (!window.confirm("Remove this legal service?")) return;
      try {
        await deleteDoc(doc(db, 'services', id));
        await logActivity('DELETE', 'services', id);
      } catch (err) {
        console.error("Delete service failed:", err);
      }
    };

    if (isAddingService || editingService) {
      const initial = editingService || {
        title: { en: '', tr: '' },
        description: { en: '', tr: '' },
        fullDescription: { en: '', tr: '' },
        icon: 'Briefcase',
        expertise: [],
        order: MOCK_SERVICES.length + firestoreServices.length,
        relatedCategory: ''
      };

      return (
        <div className="max-w-4xl bg-white border border-brand-navy/5 rounded-sm shadow-xl p-12">
          <div className="flex items-center justify-between mb-12">
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">
              {editingService ? 'Refine Service Details' : 'Provision New Legal Service'}
            </h3>
            <button onClick={() => {setEditingService(null); setIsAddingService(false);}} className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 hover:text-brand-navy flex items-center gap-2">
              <ArrowLeft className="w-3 h-3" /> Cancel
            </button>
          </div>
          
          <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Title (EN)</label>
                  <input name="title_en" defaultValue={initial.title?.en} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Title (TR)</label>
                  <input name="title_tr" defaultValue={initial.title?.tr} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Short Description (EN)</label>
                <textarea name="desc_en" defaultValue={initial.description?.en} rows={3} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Short Description (TR)</label>
                <textarea name="desc_tr" defaultValue={initial.description?.tr} rows={3} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Lucide Icon Name</label>
                  <input name="icon" defaultValue={initial.icon} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Order</label>
                  <input name="order" type="number" defaultValue={initial.order} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Full Service Detail (EN)</label>
                <textarea name="full_en" defaultValue={initial.fullDescription?.en} rows={5} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Full Service Detail (TR)</label>
                <textarea name="full_tr" defaultValue={initial.fullDescription?.tr} rows={5} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Expertise Areas (Comma separated)</label>
                <input name="expertise" defaultValue={initial.expertise?.join(', ')} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Related Blog Category / İlişkili Makale Kategorisi</label>
                <input 
                  name="relatedCategory" 
                  defaultValue={initial.relatedCategory || ''} 
                  list="blog-category-list"
                  placeholder="e.g. Şirketler Hukuku"
                  className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" 
                />
                <datalist id="blog-category-list">
                  {blogCategories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
                <p className="text-[9px] text-brand-navy/40 mt-1 uppercase tracking-wider font-semibold">
                  * Related insights on this service detail page will pull from this category. If left empty, it falls back to matching service title.
                </p>
              </div>
            </div>

            <div className="md:col-span-2 pt-8">
              <button disabled={isSubmitting} type="submit" className="bg-brand-navy text-white px-10 py-5 text-[10px] uppercase tracking-[0.2em] font-black flex items-center gap-3 hover:bg-brand-gold transition-all shadow-xl">
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Updating Firm Capabilities...' : 'Deploy Service Update'}
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">Service Portfolio</h3>
          <button onClick={() => setIsAddingService(true)} className="bg-brand-gold text-white px-6 py-3 text-[10px] uppercase tracking-widest font-bold hover:bg-brand-navy transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Provision New Capability
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {firestoreServices.map((service: any) => (
            <div key={service.id} className="bg-white p-8 border border-brand-navy/5 rounded-sm group hover:shadow-lg transition-all relative">
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-brand-offwhite flex items-center justify-center rounded-sm text-brand-navy group-hover:bg-brand-gold group-hover:text-white transition-all">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditingService(service)} className="p-2 text-brand-navy/20 hover:text-brand-gold transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => deleteService(service.id)} className="p-2 text-brand-navy/20 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <h4 className="text-sm font-bold text-brand-navy mb-2">{service.title?.en}</h4>
              <p className="text-[10px] text-brand-navy/40 uppercase tracking-widest font-bold mb-4">{service.icon}</p>
              <p className="text-[10px] text-brand-navy/60 line-clamp-2 leading-relaxed italic">
                "{service.description?.en}"
              </p>
            </div>
          ))}
          
          {/* Mock Services - Now editable to 'take ownership' */}
          {MOCK_SERVICES.filter(ms => !firestoreServices.find((fs:any) => fs.id === ms.id)).map((s: any) => (
            <div key={s.id} className="bg-white/50 p-8 border border-dashed border-brand-navy/10 rounded-sm group hover:shadow-md transition-all relative">
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-brand-offwhite/50 flex items-center justify-center rounded-sm text-brand-navy/30 group-hover:bg-brand-gold/20 group-hover:text-brand-navy transition-all">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setEditingService({...s, id: undefined})} // Reset ID so it saves as new Firestore doc
                    className="p-2 text-brand-navy/20 hover:text-brand-gold transition-colors"
                    title="Edit to establish in Firestore"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <span className="text-[8px] uppercase tracking-widest font-black text-brand-navy/20">Initial Item</span>
                </div>
              </div>
              <h4 className="text-sm font-bold text-brand-navy/40 mb-2">{s.title?.en || s.title}</h4>
              <p className="text-[10px] text-brand-navy/20 uppercase tracking-widest font-bold mb-4">{s.icon}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSEOHealth = () => {
    const mergedPosts = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPosts.find(p => p.id === mockPost.id)) {
        mergedPosts.push(mockPost as any as BlogPost);
      }
    });

    const analyzedPosts = mergedPosts.map(post => {
      const trTitle = post.title?.tr || post.title?.en || (typeof post.title === 'string' ? post.title : '');
      const trExcerpt = post.excerpt?.tr || post.excerpt?.en || (typeof post.excerpt === 'string' ? post.excerpt : '');
      const trDesc = post.metaDescription || trExcerpt;
      const slug = getPostSlug(post);
      const keywordsStr = post.seoKeywords || '';
      const keywordsList = keywordsStr ? keywordsStr.split(',').map(k => k.trim()).filter(Boolean) : [];
      const hasImage = !!post.image;
      const hasLanguage = !!post.language;

      const checks = [
        {
          id: 'title',
          name: 'Meta Title Tag',
          description: 'Optimum length: 40-70 characters. Appears as the clickable headline in search results.',
          value: trTitle,
          length: trTitle.length,
          status: !trTitle ? 'fail' : (trTitle.length >= 40 && trTitle.length <= 70) ? 'pass' : 'warn',
          feedback: !trTitle 
            ? 'Missing! Search engines will fallback to filename or header.' 
            : (trTitle.length < 40)
              ? `Too short (${trTitle.length} chars). Recommend adding descriptive keywords (target 40-70).`
              : (trTitle.length > 70)
                ? `Too long (${trTitle.length} chars). Headline may be truncated in Google search results.`
                : 'Excellent title length for optimal click-through rates.'
        },
        {
          id: 'description',
          name: 'Meta Description',
          description: 'Optimum length: 100-200 characters. Summarizes the content of the article for search results.',
          value: trDesc,
          length: trDesc.length,
          status: !trDesc ? 'fail' : (trDesc.length >= 100 && trDesc.length <= 200) ? 'pass' : 'warn',
          feedback: !trDesc 
            ? 'Missing! Search engines will autogenerate a description from random page text.' 
            : (trDesc.length < 100)
              ? `Too short (${trDesc.length} chars). Recommend explaining key takeaways (target 100-200).`
              : (trDesc.length > 200)
                ? `Too long (${trDesc.length} chars). Will be truncated in search snippets.`
                : 'Perfect description length. Clear, informative and engaging.'
        },
        {
          id: 'canonical',
          name: 'Canonical Tag Link',
          description: 'Must match a valid lowercase slug. Tells search engines which URL to index to prevent duplicate content issues.',
          value: slug ? `https://resenlegal.com/blog/${slug}/` : '',
          length: slug.length,
          status: !slug ? 'fail' : /^[a-z0-9-_]+$/.test(slug) ? 'pass' : 'warn',
          feedback: !slug 
            ? 'Critical! No slug set. Cannot generate a canonical index URL.' 
            : !/^[a-z0-9-_]+$/.test(slug)
              ? 'Warning! Slug contains uppercase letters or invalid symbols. Use lowercase & hyphens only.'
              : 'Valid canonical URL structured correctly.'
        },
        {
          id: 'keywords',
          name: 'SEO Focus Keywords',
          description: 'Must have at least 3 comma-separated terms to anchor targeted search terms.',
          value: keywordsStr,
          length: keywordsList.length,
          status: keywordsList.length >= 3 ? 'pass' : (keywordsList.length > 0 ? 'warn' : 'fail'),
          feedback: keywordsList.length === 0 
            ? 'Missing! Add comma-separated search phrases (e.g., "göçmenlik, oturma izni").' 
            : keywordsList.length < 3
              ? `Few keywords (${keywordsList.length}/3). Add a couple more specific key phrases.`
              : 'Strong set of keywords configured.'
        },
        {
          id: 'ogImage',
          name: 'Open Graph (OG) Image',
          description: 'Provides a thumbnail graphic for rich preview card visual formatting on LinkedIn, Twitter, etc.',
          value: post.image,
          length: post.image ? 1 : 0,
          status: hasImage ? 'pass' : 'fail',
          feedback: !hasImage 
            ? 'Missing! Social platforms will display empty gray boxes when shared.' 
            : 'Open Graph cover art is correctly configured.'
        },
        {
          id: 'language',
          name: 'HTML Lang Directive',
          description: 'Tells search crawlers the native language spoken in the content (TR or EN) to display to correct search regions.',
          value: post.language || 'Not set',
          length: post.language ? post.language.length : 0,
          status: hasLanguage ? 'pass' : 'warn',
          feedback: !hasLanguage 
            ? 'Not set! Will default to overall site default. Highly recommend declaring the specific article language.' 
            : `Language correctly set to "${post.language.toUpperCase()}".`
        }
      ];

      const totalPoints = checks.reduce((acc, c) => acc + (c.status === 'pass' ? 2 : c.status === 'warn' ? 1 : 0), 0);
      const maxPoints = checks.length * 2;
      const score = Math.round((totalPoints / maxPoints) * 100);

      let rating: 'Excellent' | 'Good' | 'Needs Work' | 'Critical' = 'Critical';
      let ratingColor = 'text-red-700 bg-red-50 border-red-200';
      let ratingBadge = 'bg-red-500 text-white';
      if (score >= 90) {
        rating = 'Excellent';
        ratingColor = 'text-green-700 bg-green-50 border-green-200';
        ratingBadge = 'bg-green-600 text-white';
      } else if (score >= 75) {
        rating = 'Good';
        ratingColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
        ratingBadge = 'bg-emerald-600 text-white';
      } else if (score >= 50) {
        rating = 'Needs Work';
        ratingColor = 'text-amber-700 bg-amber-50 border-amber-200';
        ratingBadge = 'bg-amber-500 text-white';
      }

      return {
        post,
        score,
        rating,
        ratingColor,
        ratingBadge,
        checks,
        title: trTitle,
        slug,
        category: post.category,
        language: post.language || 'tr'
      };
    });

    // Calculate aggregated metrics
    const overallScore = Math.round(analyzedPosts.reduce((acc, p) => acc + p.score, 0) / Math.max(analyzedPosts.length, 1));
    const countExcellent = analyzedPosts.filter(p => p.rating === 'Excellent').length;
    const countGood = analyzedPosts.filter(p => p.rating === 'Good').length;
    const countNeedsWork = analyzedPosts.filter(p => p.rating === 'Needs Work').length;
    const countCritical = analyzedPosts.filter(p => p.rating === 'Critical').length;

    const missingTitles = analyzedPosts.filter(p => p.checks.find(c => c.id === 'title')?.status === 'fail').length;
    const missingDescriptions = analyzedPosts.filter(p => p.checks.find(c => c.id === 'description')?.status === 'fail').length;
    const missingKeywords = analyzedPosts.filter(p => p.checks.find(c => c.id === 'keywords')?.status === 'fail').length;
    const missingSlugs = analyzedPosts.filter(p => p.checks.find(c => c.id === 'canonical')?.status === 'fail').length;

    const brokenCount = linkScanResults.filter(l => l.status === 'broken').length;
    const okCount = linkScanResults.filter(l => l.status === 'ok').length;

    const filteredLinks = linkScanResults.filter(link => {
      const matchesStatus = linkFilter === 'all' || link.status === linkFilter;
      const matchesType = linkTypeFilter === 'all' || 
                          (linkTypeFilter === 'internal' && !link.isExternal) || 
                          (linkTypeFilter === 'external' && link.isExternal);
      return matchesStatus && matchesType;
    });

    // Filter posts according to query
    const filteredPosts = analyzedPosts.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(seoSearchQuery.toLowerCase()) || 
                            p.slug.toLowerCase().includes(seoSearchQuery.toLowerCase());
      const matchesHealth = seoHealthFilter === 'all' || p.rating === seoHealthFilter;
      const matchesLanguage = seoLanguageFilter === 'all' || p.language === seoLanguageFilter;
      return matchesSearch && matchesHealth && matchesLanguage;
    });

    return (
      <div className="space-y-10">
        {/* SEO Audit & Report Generator Card */}
        <div className="bg-gradient-to-r from-brand-navy to-brand-navy/90 p-8 rounded-sm text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-brand-navy/10 relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-brand-gold/10 pointer-events-none blur-3xl" />
          
          <div className="space-y-2 relative z-10 max-w-2xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-gold" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-brand-gold">SEO Audit Command Center</span>
            </div>
            <h3 className="text-xl font-serif font-bold text-white leading-tight">Executive SEO Metadata Report</h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Generate and download an audit summarizing the SEO health and meta-tag status of all published and draft articles. This PDF highlights critical deficiencies (missing description, title length mismatches, missing OG images, invalid canonical links) for rapid indexing optimization.
            </p>
          </div>
          
          <button
            onClick={generateSeoPdfReport}
            className="bg-brand-gold hover:bg-white text-brand-navy hover:text-brand-navy px-8 py-4 text-[10px] uppercase tracking-[0.15em] font-black flex items-center gap-3.5 transition-all duration-300 shadow-lg shrink-0 group relative z-10"
          >
            <Download className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
            Download PDF Audit Report
          </button>
        </div>

        {/* Hyperlink Integrity & Crawler Section */}
        <div className="bg-white border border-brand-navy/5 rounded-sm shadow-sm p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-navy/5 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-gold" />
                <h3 className="text-xs uppercase tracking-[0.2em] font-black text-brand-navy">Hyperlink & Routing Integrity Scanner</h3>
              </div>
              <p className="text-[11px] text-brand-navy/50 leading-relaxed">
                Scan all blog post content for dead internal routes (e.g. broken article slugs, missing service pages) and broken external outbound web links.
              </p>
            </div>
            
            <div className="shrink-0 flex items-center gap-3">
              {lastScanTime && !isScanningLinks && (
                <span className="text-[9px] text-brand-navy/40 uppercase tracking-wider font-bold">
                  Last Scanned: {lastScanTime}
                </span>
              )}
              <button
                onClick={runLinkScan}
                disabled={isScanningLinks}
                className={cn(
                  "px-6 py-3 text-[10px] uppercase tracking-widest font-black flex items-center gap-2 transition-all shadow-sm",
                  isScanningLinks 
                    ? "bg-brand-navy/10 text-brand-navy/40 cursor-not-allowed" 
                    : "bg-brand-navy text-white hover:bg-brand-gold hover:text-brand-navy"
                )}
              >
                <RefreshCw className={cn("w-3.5 h-3.5", isScanningLinks && "animate-spin")} />
                {isScanningLinks ? "Scanning..." : "Scan Blog Links"}
              </button>
            </div>
          </div>

          {/* Active Scanning Animation & Progress */}
          {isScanningLinks && (
            <div className="bg-brand-offwhite p-6 rounded-sm border border-brand-navy/5 space-y-4 animate-pulse">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy">
                <span>{scanProgress.articleTitle}</span>
                <span>{scanProgress.current} / {scanProgress.total} links verified</span>
              </div>
              <div className="w-full bg-brand-navy/10 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-gold rounded-full transition-all duration-300" 
                  style={{ width: `${(scanProgress.current / Math.max(scanProgress.total, 1)) * 100}%` }}
                />
              </div>
              <p className="text-[9px] text-brand-navy/40 italic">
                Scanning outbound links via server proxy to prevent CORS restrictions. Please do not close this tab.
              </p>
            </div>
          )}

          {/* Statistics Grid */}
          {linkScanResults.length > 0 && !isScanningLinks && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-brand-offwhite p-4 border border-brand-navy/5 rounded-sm">
                <div className="text-[9px] uppercase tracking-wider font-black text-brand-navy/40 mb-1">Total Found Links</div>
                <div className="text-2xl font-serif font-black text-brand-navy">{linkScanResults.length}</div>
              </div>
              <div className="bg-green-50 p-4 border border-green-200/50 rounded-sm">
                <div className="text-[9px] uppercase tracking-wider font-black text-green-800/60 mb-1">Healthy Links (PASS)</div>
                <div className="text-2xl font-serif font-black text-green-700">{okCount}</div>
              </div>
              <div className={cn(
                "p-4 border rounded-sm",
                brokenCount > 0 ? "bg-red-50 border-red-200/50" : "bg-brand-offwhite border-brand-navy/5"
              )}>
                <div className={cn("text-[9px] uppercase tracking-wider font-black mb-1", brokenCount > 0 ? "text-red-800/60" : "text-brand-navy/40")}>Broken Links (FLAGGED)</div>
                <div className={cn("text-2xl font-serif font-black", brokenCount > 0 ? "text-red-700" : "text-brand-navy")}>{brokenCount}</div>
              </div>
            </div>
          )}

          {/* Results Table & Filter Controls */}
          {linkScanResults.length > 0 && !isScanningLinks && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-brand-offwhite p-4 rounded-sm border border-brand-navy/5">
                <div className="text-[9px] uppercase tracking-wider font-bold text-brand-navy/60">
                  Showing {filteredLinks.length} filtered links of {linkScanResults.length}
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex-1 sm:flex-none">
                    <select
                      value={linkFilter}
                      onChange={(e) => setLinkFilter(e.target.value as any)}
                      className="w-full bg-white border border-brand-navy/10 px-3 py-2 text-[9px] uppercase tracking-wider font-black text-brand-navy focus:ring-1 focus:ring-brand-gold"
                    >
                      <option value="all">All Statuses</option>
                      <option value="broken">Broken / Flagged Only</option>
                      <option value="ok">Healthy Links Only</option>
                    </select>
                  </div>

                  <div className="flex-1 sm:flex-none">
                    <select
                      value={linkTypeFilter}
                      onChange={(e) => setLinkTypeFilter(e.target.value as any)}
                      className="w-full bg-white border border-brand-navy/10 px-3 py-2 text-[9px] uppercase tracking-wider font-black text-brand-navy focus:ring-1 focus:ring-brand-gold"
                    >
                      <option value="all">All Link Types</option>
                      <option value="internal">Internal Only</option>
                      <option value="external">External Only</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Table list */}
              <div className="border border-brand-navy/5 rounded-sm overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-brand-offwhite text-[9px] uppercase tracking-widest font-black text-brand-navy/60 border-b border-brand-navy/5">
                        <th className="p-4 pl-6">Link Anchor Text</th>
                        <th className="p-4">Target URL / Destination</th>
                        <th className="p-4">Source Post & Lang</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 pr-6 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-navy/5 text-xs">
                      {filteredLinks.map((link, idx) => (
                        <tr key={idx} className="hover:bg-brand-offwhite/50 transition-colors">
                          <td className="p-4 pl-6 font-bold text-brand-navy max-w-[180px] truncate">
                            "{link.text || 'Empty Anchor Text'}"
                          </td>
                          <td className="p-4 font-mono text-[10px] text-brand-navy/60 max-w-[240px] truncate">
                            <span title={link.url}>{link.url}</span>
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <div className="font-bold text-brand-navy/80 max-w-[180px] truncate">{link.postTitle}</div>
                              <span className="inline-block text-[8px] uppercase tracking-wider bg-brand-navy/5 px-1 rounded text-brand-navy/60 font-bold">
                                {link.lang.toUpperCase()}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={cn(
                              "text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold",
                              link.isExternal ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-blue-50 text-blue-800 border border-blue-200"
                            )}>
                              {link.isExternal ? 'External' : 'Internal'}
                            </span>
                          </td>
                          <td className="p-4">
                            {link.status === 'ok' ? (
                              <span className="inline-flex items-center gap-1 text-green-700 font-bold text-[10px]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                                PASS {link.statusCode ? `(${link.statusCode})` : ''}
                              </span>
                            ) : (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 text-red-700 font-bold text-[10px]">
                                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                                  BROKEN {link.statusCode ? `(${link.statusCode})` : ''}
                                </span>
                                {link.error && (
                                  <p className="text-[9px] text-red-500/80 leading-normal max-w-[150px] font-medium">{link.error}</p>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="p-4 pr-6 text-right">
                            <button
                              onClick={() => handleFixLink(link.postId)}
                              className="bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy px-3 py-1.5 text-[9px] uppercase tracking-widest font-black transition-colors"
                            >
                              Fix Link
                            </button>
                          </td>
                        </tr>
                      ))}

                      {filteredLinks.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-xs text-brand-navy/40 italic bg-white">
                            No links match the selected filter criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {linkScanResults.length === 0 && !isScanningLinks && (
            <div className="bg-brand-offwhite p-12 text-center border border-brand-navy/5 rounded-sm">
              <Globe className="w-8 h-8 text-brand-navy/20 mx-auto mb-3" />
              <p className="text-xs font-bold text-brand-navy">No scan history found</p>
              <p className="text-[10px] text-brand-navy/40 max-w-md mx-auto mt-1 mb-4">
                Click "Scan Blog Links" to analyze all internal routing and verify outbound hyper-links for 404 or dead ends.
              </p>
            </div>
          )}
        </div>

        {/* Google SERP Search Results Preview Tool */}
        <div className="bg-white border border-brand-navy/10 rounded-sm shadow-md p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-navy/5 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-blue-600" />
                <h3 className="text-xs uppercase tracking-[0.2em] font-black text-brand-navy">Google SERP Snippet Preview Tool</h3>
              </div>
              <p className="text-[11px] text-brand-navy/60 leading-relaxed">
                Simulate how blog posts appear in Google search engine results pages (SERP). Test title lengths, meta descriptions, and URL slugs across Desktop and Mobile viewports.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setSerpDevice('desktop')}
                className={cn(
                  "px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer",
                  serpDevice === 'desktop' ? "bg-brand-navy text-white" : "bg-brand-navy/5 text-brand-navy/60 hover:bg-brand-navy/10"
                )}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </button>
              <button
                onClick={() => setSerpDevice('mobile')}
                className={cn(
                  "px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer",
                  serpDevice === 'mobile' ? "bg-brand-navy text-white" : "bg-brand-navy/5 text-brand-navy/60 hover:bg-brand-navy/10"
                )}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Controls */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-black text-brand-navy/70 mb-1.5">
                  Load Article Metadata
                </label>
                <select
                  value={serpSelectedPost?.id || ''}
                  onChange={(e) => handleSelectSerpPost(e.target.value)}
                  className="w-full bg-brand-offwhite border border-brand-navy/10 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                >
                  <option value="">Custom Input / New Draft Preview</option>
                  {[...firestoreBlog, ...MOCK_BLOG.filter(m => !firestoreBlog.some(f => f.id === m.id))].map(p => {
                    const titleStr = typeof p.title === 'string' ? p.title : (p.title?.tr || p.title?.en || p.id);
                    return (
                      <option key={p.id} value={p.id}>
                        {titleStr}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-black text-brand-navy/70">
                    Google Title ({serpTitle.length} / 60 chars)
                  </label>
                  <span className={cn(
                    "text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider",
                    serpTitle.length >= 40 && serpTitle.length <= 60 
                      ? "bg-green-100 text-green-800" 
                      : serpTitle.length < 40 
                        ? "bg-amber-100 text-amber-800" 
                        : "bg-red-100 text-red-800"
                  )}>
                    {serpTitle.length >= 40 && serpTitle.length <= 60 ? "Optimal Length" : serpTitle.length < 40 ? "Too Short (<40)" : "Truncated (>60)"}
                  </span>
                </div>
                <input
                  type="text"
                  value={serpTitle}
                  onChange={(e) => setSerpTitle(e.target.value)}
                  placeholder="e.g. Boşanma Davası Rehberi | Resen Legal"
                  className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                />
                <div className="w-full bg-brand-navy/5 h-1 rounded-full overflow-hidden mt-1">
                  <div 
                    className={cn(
                      "h-full transition-all duration-300",
                      serpTitle.length >= 40 && serpTitle.length <= 60 ? "bg-green-500" : serpTitle.length < 40 ? "bg-amber-400" : "bg-red-500"
                    )}
                    style={{ width: `${Math.min((serpTitle.length / 60) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-black text-brand-navy/70">
                    Meta Description ({serpMetaDesc.length} / 160 chars)
                  </label>
                  <span className={cn(
                    "text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider",
                    serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 
                      ? "bg-green-100 text-green-800" 
                      : serpMetaDesc.length < 120 
                        ? "bg-amber-100 text-amber-800" 
                        : "bg-red-100 text-red-800"
                  )}>
                    {serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 ? "Optimal Length" : serpMetaDesc.length < 120 ? "Too Short (<120)" : "Truncated (>160)"}
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={serpMetaDesc}
                  onChange={(e) => setSerpMetaDesc(e.target.value)}
                  placeholder="e.g. Türkiye ve İngiltere boşanma davaları, mal paylaşımı ve velayet süreçleri hakkında hukuki danışmanlık rehberi."
                  className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none resize-none"
                />
                <div className="w-full bg-brand-navy/5 h-1 rounded-full overflow-hidden mt-1">
                  <div 
                    className={cn(
                      "h-full transition-all duration-300",
                      serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 ? "bg-green-500" : serpMetaDesc.length < 120 ? "bg-amber-400" : "bg-red-500"
                    )}
                    style={{ width: `${Math.min((serpMetaDesc.length / 160) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-black text-brand-navy/70 mb-1.5">
                  URL Slug Segment
                </label>
                <div className="flex items-center">
                  <span className="bg-brand-navy/5 border border-r-0 border-brand-navy/15 p-2.5 text-[10px] font-mono text-brand-navy/50 rounded-l-sm select-none">
                    https://resenlegal.com/blog/
                  </span>
                  <input
                    type="text"
                    value={serpSlug}
                    onChange={(e) => setSerpSlug(e.target.value)}
                    className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-mono font-medium text-brand-navy rounded-r-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              {serpSaveSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <span>{serpSaveSuccess}</span>
                </div>
              )}

              {serpSaveError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{serpSaveError}</span>
                </div>
              )}

              {serpSelectedPost && (
                <button
                  onClick={saveSerpMetadataToPost}
                  disabled={serpIsSaving}
                  className="w-full bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy py-3 text-[10px] uppercase tracking-widest font-black transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {serpIsSaving ? 'Saving to Firestore...' : 'Save Meta Tags to Selected Post'}
                </button>
              )}
            </div>

            {/* Live Google Search Results Display */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-sm p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400 inline-block" />
                    <div className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                    <div className="w-3 h-3 rounded-full bg-green-400 inline-block" />
                    <span className="text-[10px] font-mono text-slate-400 ml-2">google.com search result simulator</span>
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500">
                    {serpDevice === 'desktop' ? 'Desktop View' : 'Mobile View'}
                  </span>
                </div>

                {/* Google Snippet Container */}
                <div className={cn(
                  "bg-white p-5 rounded-md border border-slate-200/80 shadow-sm transition-all",
                  serpDevice === 'mobile' && "max-w-[360px] mx-auto border-slate-300 shadow-md"
                )}>
                  {/* Site identity header */}
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-6 h-6 rounded-full bg-brand-navy flex items-center justify-center text-brand-gold text-[10px] font-bold shrink-0">
                      ⚖️
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-[#202124] leading-none truncate font-sans">
                        Resen Legal & Consultancy
                      </div>
                      <div className="text-[11px] text-[#4d5156] leading-tight truncate font-sans">
                        https://resenlegal.com › blog › {serpSlug || 'post-slug'}
                      </div>
                    </div>
                  </div>

                  {/* Title Link */}
                  <h4 className={cn(
                    "font-sans font-normal text-[#1a0dab] hover:underline cursor-pointer leading-snug mt-1",
                    serpDevice === 'desktop' ? "text-[18px]" : "text-[20px]"
                  )}>
                    {serpTitle.length > 60 
                      ? `${serpTitle.substring(0, 58)}...` 
                      : (serpTitle || 'Article Title - Resen Legal')}
                  </h4>

                  {/* Snippet text */}
                  <p className={cn(
                    "font-sans text-[#4d5156] leading-normal mt-1.5",
                    serpDevice === 'desktop' ? "text-[13px]" : "text-[14px]"
                  )}>
                    {serpMetaDesc.length > 160 
                      ? `${serpMetaDesc.substring(0, 157)}...` 
                      : (serpMetaDesc || 'Meta description snippet will appear here in Google search engine results...')}
                  </p>
                </div>

                {/* Quality Tips Box */}
                <div className="bg-blue-50/60 border border-blue-200/60 rounded-sm p-4 text-[11px] space-y-1.5 text-blue-900">
                  <div className="font-bold flex items-center gap-1.5 uppercase text-[9px] tracking-wider text-blue-800">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    SEO Snippet Quality Tips
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-blue-800/80 font-normal leading-relaxed text-[10.5px]">
                    <li>Keep titles under 60 characters to avoid trailing <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">...</code> cutoffs on Google.</li>
                    <li>Include high-intent keywords (e.g., <i>Boşanma Davası, İkamet İzni, Gayrimenkul Hukuku</i>) near the beginning.</li>
                    <li>Craft meta descriptions (120-160 chars) with a compelling call-to-action to maximize click-through rate (CTR).</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SEO Dashboard Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-2 flex flex-col justify-center">
            <div className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40">Overall Blog SEO Score</div>
            <div className="text-4xl font-serif text-brand-navy font-bold flex items-baseline gap-2">
              <span className={cn(
                overallScore >= 90 ? "text-green-600" : overallScore >= 75 ? "text-emerald-600" : overallScore >= 50 ? "text-amber-500" : "text-red-500"
              )}>
                {overallScore}%
              </span>
              <span className="text-xs text-brand-navy/30 font-sans font-normal">average score</span>
            </div>
            <div className="w-full bg-brand-navy/5 h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-1000",
                  overallScore >= 90 ? "bg-green-500" : overallScore >= 75 ? "bg-emerald-500" : overallScore >= 50 ? "bg-amber-400" : "bg-red-500"
                )}
                style={{ width: `${overallScore}%` }}
              />
            </div>
          </div>

          <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-3 col-span-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40 mb-1">Health Distribution</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/60">
                  <span>Excellent</span>
                  <span className="text-green-600">{countExcellent} post{countExcellent !== 1 && 's'}</span>
                </div>
                <div className="w-full bg-brand-navy/5 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${(countExcellent / Math.max(analyzedPosts.length, 1)) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/60">
                  <span>Good</span>
                  <span className="text-emerald-600">{countGood} post{countGood !== 1 && 's'}</span>
                </div>
                <div className="w-full bg-brand-navy/5 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(countGood / Math.max(analyzedPosts.length, 1)) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/60">
                  <span>Needs Work</span>
                  <span className="text-amber-500">{countNeedsWork} post{countNeedsWork !== 1 && 's'}</span>
                </div>
                <div className="w-full bg-brand-navy/5 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${(countNeedsWork / Math.max(analyzedPosts.length, 1)) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/60">
                  <span>Critical</span>
                  <span className="text-red-500">{countCritical} post{countCritical !== 1 && 's'}</span>
                </div>
                <div className="w-full bg-brand-navy/5 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: `${(countCritical / Math.max(analyzedPosts.length, 1)) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40">Critical Deficiencies</div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/70">
                <span>Missing Description</span>
                <span className={missingDescriptions > 0 ? "text-red-500 font-black" : "text-green-600"}>{missingDescriptions}</span>
              </div>
              <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/70">
                <span>Missing Keywords</span>
                <span className={missingKeywords > 0 ? "text-amber-600 font-black" : "text-green-600"}>{missingKeywords}</span>
              </div>
              <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/70">
                <span>Missing Slugs/Canonical</span>
                <span className={missingSlugs > 0 ? "text-red-500 font-black" : "text-green-600"}>{missingSlugs}</span>
              </div>
              <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-brand-navy/70">
                <span>Missing Title</span>
                <span className={missingTitles > 0 ? "text-red-500 font-black" : "text-green-600"}>{missingTitles}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="w-full md:flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-navy/30" />
              <input 
                type="text" 
                placeholder="Search articles by title, keywords or slug..."
                value={seoSearchQuery}
                onChange={(e) => setSeoSearchQuery(e.target.value)}
                className="w-full bg-brand-offwhite border-none pl-12 pr-4 py-4 text-xs font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all"
              />
            </div>
            
            <div className="flex flex-wrap gap-4 w-full md:w-auto">
              <div className="space-y-1 flex-1 md:flex-none">
                <label className="text-[8px] uppercase tracking-widest font-black text-brand-navy/40">Health Status</label>
                <select 
                  value={seoHealthFilter}
                  onChange={(e) => setSeoHealthFilter(e.target.value as any)}
                  className="w-full bg-brand-offwhite border-none p-3 text-[10px] uppercase tracking-wider font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all"
                >
                  <option value="all">All Grades</option>
                  <option value="Excellent">Excellent (&gt;= 90)</option>
                  <option value="Good">Good (75-89)</option>
                  <option value="Needs Work">Needs Work (50-74)</option>
                  <option value="Critical">Critical (&lt; 50)</option>
                </select>
              </div>

              <div className="space-y-1 flex-1 md:flex-none">
                <label className="text-[8px] uppercase tracking-widest font-black text-brand-navy/40">Language</label>
                <select 
                  value={seoLanguageFilter}
                  onChange={(e) => setSeoLanguageFilter(e.target.value as any)}
                  className="w-full bg-brand-offwhite border-none p-3 text-[10px] uppercase tracking-wider font-bold text-brand-navy focus:ring-1 focus:ring-brand-gold transition-all"
                >
                  <option value="all">All Languages</option>
                  <option value="tr">Turkish (TR)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Audit List */}
        <div className="space-y-6">
          <h3 className="text-xs uppercase tracking-[0.25em] font-black text-brand-navy/60">
            Article SEO Audit Log ({filteredPosts.length} matches)
          </h3>

          <div className="space-y-4">
            {filteredPosts.map((record) => {
              const isOpen = selectedSeoPostId === record.post.id;
              
              return (
                <div 
                  key={record.post.id} 
                  className={cn(
                    "bg-white border rounded-sm transition-all overflow-hidden",
                    isOpen ? "border-brand-gold ring-1 ring-brand-gold/10 shadow-md" : "border-brand-navy/5 hover:border-brand-navy/20"
                  )}
                >
                  {/* Header row */}
                  <div 
                    onClick={() => setSelectedSeoPostId(isOpen ? null : record.post.id)}
                    className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-brand-navy group-hover:text-brand-gold transition-colors">
                          {record.title}
                        </span>
                        <span className="text-[9px] uppercase tracking-widest px-1.5 py-0.5 bg-brand-navy/5 text-brand-navy font-bold rounded">
                          {record.language}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[9px] font-mono text-brand-navy/40 uppercase font-bold">
                        <span>slug: /{record.slug}</span>
                        <span>•</span>
                        <span>category: {record.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className={cn(
                          "inline-block text-[9px] uppercase tracking-widest font-black px-2.5 py-1 border rounded-sm",
                          record.ratingColor
                        )}>
                          {record.rating} ({record.score}%)
                        </span>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          openSerpPreviewModal(record.post);
                        }}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-3.5 py-2 text-[9px] uppercase tracking-widest font-black transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Search className="w-3 h-3 text-blue-600" />
                        Google Preview
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingBlogPost(record.post);
                          setIsBlogFormOpen(true);
                        }}
                        className="bg-brand-navy hover:bg-brand-gold text-white px-3.5 py-2 text-[9px] uppercase tracking-widest font-black transition-colors"
                      >
                        Edit Metadata
                      </button>
                    </div>
                  </div>

                  {/* Checklist Drawer */}
                  {isOpen && (
                    <div className="border-t border-brand-navy/5 bg-brand-offwhite/50 p-8 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40">
                            SEO Checklist Breakdown
                          </h4>
                          <div className="space-y-3">
                            {record.checks.map(check => (
                              <div key={check.id} className="bg-white p-4 border border-brand-navy/5 rounded-sm flex items-start gap-3.5">
                                <div className="shrink-0 mt-0.5">
                                  {check.status === 'pass' ? (
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                  ) : check.status === 'warn' ? (
                                    <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse" />
                                  ) : (
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  )}
                                </div>
                                <div className="space-y-1 flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-brand-navy">{check.name}</span>
                                    <span className={cn(
                                      "text-[8px] uppercase tracking-widest font-black px-1 rounded-sm",
                                      check.status === 'pass' ? "bg-green-50 text-green-700" : check.status === 'warn' ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
                                    )}>
                                      {check.status.toUpperCase()}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-brand-navy/60 leading-relaxed">
                                    {check.feedback}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Direct Metadata Preview & Quick Fix Info */}
                        <div className="space-y-6">
                          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm space-y-4">
                            <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40">
                              Google Search Snippet Preview
                            </h4>
                            <div className="space-y-1 font-sans">
                              <div className="text-[#1a0dab] text-lg font-normal hover:underline cursor-pointer font-sans truncate">
                                {record.title} | Resen Legal
                              </div>
                              <div className="text-[#006621] text-xs font-mono">
                                https://resenlegal.com/blog/{record.slug}/
                              </div>
                              <div className="text-[#545454] text-xs leading-relaxed max-w-md line-clamp-2">
                                {record.checks.find(c => c.id === 'description')?.value || "Missing meta description. Click Edit Metadata to set a high-converting, keyword-rich SEO description."}
                              </div>
                            </div>
                          </div>

                          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm space-y-4">
                            <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-navy/40">
                              Quick Indexing Optimization Guidelines
                            </h4>
                            <ul className="space-y-2 text-[10px] text-brand-navy/60 leading-relaxed list-disc list-inside">
                              <li>Keep meta titles under 60 chars so they don't truncate on mobile devices.</li>
                              <li>Avoid duplicate content: ensure the slug matches the canonical URL.</li>
                              <li>Include 3-5 keywords that users actually search for.</li>
                              <li>Always provide an Open Graph Image for high LinkedIn click-through rate.</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredPosts.length === 0 && (
              <div className="p-16 text-center text-xs text-brand-navy/40 italic bg-white border border-brand-navy/5 rounded-sm">
                No blog posts matching the active search or health filters.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const handleExportBlogBackup = () => {
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        totalPosts: firestoreBlog.length,
        source: 'firestore-blog',
        posts: firestoreBlog.map((post) => {
          const formattedPost: Record<string, any> = { ...post };

          const formatTimestamp = (val: any) => {
            if (!val) return val;
            if (typeof val.toDate === 'function') {
              return val.toDate().toISOString();
            }
            if (typeof val === 'object' && typeof val.seconds === 'number') {
              return new Date(val.seconds * 1000).toISOString();
            }
            return val;
          };

          if (formattedPost.createdAt) {
            formattedPost.createdAt = formatTimestamp(formattedPost.createdAt);
          }
          if (formattedPost.updatedAt) {
            formattedPost.updatedAt = formatTimestamp(formattedPost.updatedAt);
          }

          return formattedPost;
        }),
      };

      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `resenlegal-blog-backup-${dateStr}.json`;
      const jsonString = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting blog backup:', err);
    }
  };

  const handleFileSelectForImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportResultSummary(null);
    setImportStatus('analyzing');
    setIsImportModalOpen(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const content = evt.target?.result as string;
        const parsed = JSON.parse(content);

        let rawPosts: any[] = [];
        if (Array.isArray(parsed)) {
          rawPosts = parsed;
        } else if (parsed && Array.isArray(parsed.posts)) {
          rawPosts = parsed.posts;
        } else if (parsed && typeof parsed === 'object') {
          rawPosts = [parsed];
        }

        const newToImport: any[] = [];
        const skippedExisting: { id: string; title: string; reason: string }[] = [];
        let invalidItems = 0;

        const existingIds = new Set(firestoreBlog.map((p) => String(p.id).trim()));
        const existingSlugs = new Set(
          firestoreBlog.map((p) => (p.slug || getPostSlug(p)).toLowerCase().trim())
        );

        rawPosts.forEach((item) => {
          if (!item || typeof item !== 'object' || !item.title || !item.content) {
            invalidItems++;
            return;
          }

          const itemId = item.id ? String(item.id).trim() : null;
          const itemTitle = getPostTitle(item) || (typeof item.title === 'string' ? item.title : 'Untitled Article');
          const computedSlug = (item.slug || getPostSlug(item)).toLowerCase().trim();

          const isDuplicateId = itemId ? existingIds.has(itemId) : false;
          const isDuplicateSlug = computedSlug ? existingSlugs.has(computedSlug) : false;

          if (isDuplicateId || isDuplicateSlug) {
            skippedExisting.push({
              id: itemId || 'auto-generated',
              title: itemTitle,
              reason: isDuplicateId ? 'ID already exists' : 'Slug already exists',
            });
          } else {
            newToImport.push(item);
          }
        });

        setImportPreviewData({
          totalInFile: rawPosts.length,
          newToImport,
          skippedExisting,
          invalidItems,
        });
        setImportStatus('idle');
      } catch (err: any) {
        console.error('Failed to parse backup JSON file:', err);
        setImportError('Invalid JSON file format. Please ensure you uploaded a valid blog backup JSON file.');
        setImportStatus('idle');
      }
    };

    reader.onerror = () => {
      setImportError('Failed to read the selected file.');
      setImportStatus('idle');
    };

    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExecuteImport = async () => {
    if (!importPreviewData || importPreviewData.newToImport.length === 0) return;

    setImportStatus('importing');
    setImportError(null);
    let importedCount = 0;
    let skippedCount = importPreviewData.skippedExisting.length + importPreviewData.invalidItems;

    try {
      for (const post of importPreviewData.newToImport) {
        const postId = post.id ? String(post.id).trim() : null;

        // Double check in Firestore before writing to ensure safety
        if (postId) {
          const docRef = doc(db, 'blog', postId);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            skippedCount++;
            continue;
          }
        }

        // Prepare post document - MANDATORY SAFETY REQUIREMENT: Always set status to 'draft'
        const postPayload: Record<string, any> = {
          title: post.title || { tr: '', en: '' },
          excerpt: post.excerpt || { tr: '', en: '' },
          content: post.content || { tr: '', en: '' },
          image: post.image || '',
          date: post.date || new Date().toISOString().split('T')[0],
          category: post.category || 'General',
          authorId: post.authorId || user?.uid || 'admin',
          slug: post.slug || getPostSlug(post),
          status: 'draft', // Safety mandate: Always default imported items to draft
        };

        if (post.seoTitle) postPayload.seoTitle = post.seoTitle;
        if (post.seoDescription) postPayload.seoDescription = post.seoDescription;
        if (post.seoKeywords) postPayload.seoKeywords = post.seoKeywords;
        if (post.imageAlt) postPayload.imageAlt = post.imageAlt;
        if (post.views !== undefined) postPayload.views = post.views;
        if (post.likes !== undefined) postPayload.likes = post.likes;
        if (post.createdAt) postPayload.createdAt = post.createdAt;
        if (post.updatedAt) postPayload.updatedAt = post.updatedAt;

        if (postId) {
          await setDoc(doc(db, 'blog', postId), postPayload);
        } else {
          await addDoc(collection(db, 'blog'), postPayload);
        }

        importedCount++;
      }

      setImportResultSummary({
        importedCount,
        skippedCount,
      });
      setImportStatus('completed');
    } catch (err: any) {
      console.error('Error executing blog import:', err);
      setImportError('Import failed: ' + (err.message || 'Unknown error occurred'));
      setImportStatus('idle');
    }
  };

  const renderBlogDashboard = () => {
    // Merge Firestore and Mock blog posts safely
    const mergedPosts = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!mergedPosts.find(p => p.id === mockPost.id)) {
        mergedPosts.push(mockPost as any as BlogPost);
      }
    });

    // Extract unique categories safely
    const uniqueCategories = Array.from(new Set(mergedPosts.map(p => p.category))).filter(Boolean).sort();

    // Filter based on search & category & status
    const filteredPosts = mergedPosts.filter(post => {
      const titleText = getPostTitle(post).toLowerCase();
      const excerptText = getPostExcerpt(post).toLowerCase();
      const catText = (post.category || '').toLowerCase();
      const matchesSearch = titleText.includes(blogSearchQuery.toLowerCase()) || 
                            excerptText.includes(blogSearchQuery.toLowerCase()) ||
                            catText.includes(blogSearchQuery.toLowerCase());
      
      const matchesCategory = blogSelectedCategory === '' || post.category === blogSelectedCategory;
      
      const postStatus = (post as any).status || 'published';
      const matchesStatus = blogSelectedStatus === '' || postStatus === blogSelectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Stats
    const totalPublished = mergedPosts.filter(p => (p as any).status !== 'draft' && (p as any).status !== 'scheduled').length;
    const totalScheduled = mergedPosts.filter(p => (p as any).status === 'scheduled').length;
    const totalDrafts = mergedPosts.filter(p => (p as any).status === 'draft').length;
    const dbArticles = firestoreBlog.length;
    const totalCategoriesCount = uniqueCategories.length;
    const latestPostDate = mergedPosts.length > 0 
      ? [...mergedPosts].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date 
      : 'N/A';

    return (
      <div className="space-y-8">
        {/* Editorial Header Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/45 backdrop-blur-md p-6 rounded-sm border border-brand-navy/5">
          <div>
            <h3 className="text-xl font-serif text-brand-navy">Blog Editorial Executive Suite</h3>
            <p className="text-xs text-brand-navy/50 mt-1 font-light">Draft, curate, optimize SEO, and generate instant social shares for publications.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start md:self-center">
            <label
              title="Import blog articles from a JSON backup file (Adds missing posts as drafts)"
              className="bg-white text-brand-navy border border-brand-navy/20 px-5 py-3.5 text-[10px] uppercase tracking-[0.2em] font-black hover:bg-brand-navy hover:text-white transition-all flex items-center gap-2 rounded-sm cursor-pointer shadow-sm"
            >
              <Upload className="w-4 h-4 text-brand-gold" />
              Import Blog Backup
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileSelectForImport}
              />
            </label>
            <button
              onClick={handleExportBlogBackup}
              title="Download JSON backup of all Firestore blog articles"
              className="bg-white text-brand-navy border border-brand-navy/20 px-5 py-3.5 text-[10px] uppercase tracking-[0.2em] font-black hover:bg-brand-navy hover:text-white transition-all flex items-center gap-2 rounded-sm cursor-pointer shadow-sm"
            >
              <Download className="w-4 h-4 text-brand-gold" />
              Export Blog Backup
            </button>
            <button
              onClick={() => {
                setEditingBlogPost(null);
                setIsBlogFormOpen(true);
              }}
              className="bg-brand-navy text-white px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] font-black hover:bg-brand-gold hover:shadow-lg transition-all flex items-center gap-2 rounded-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Write Master Article
            </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-brand-navy/5 rounded-bl-full flex items-center justify-center transition-transform group-hover:scale-110">
              <FileText className="w-5 h-5 text-brand-navy/30" />
            </div>
            <p className="text-[9px] uppercase tracking-[0.2em] font-black text-brand-navy/40">Publications Stream</p>
            <h4 className="text-3xl font-serif text-brand-navy mt-2">{totalPublished} <span className="text-xs font-sans text-brand-navy/50 ml-1 font-light">live</span></h4>
            <div className="text-[10px] text-brand-navy/40 mt-3 font-medium flex items-center gap-1.5">
              <span className="text-brand-gold font-bold">{dbArticles}</span> active database syncs
            </div>
          </div>

          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-50 rounded-bl-full flex items-center justify-center transition-transform group-hover:scale-110">
              <Clock className="w-5 h-5 text-indigo-500" />
            </div>
            <p className="text-[9px] uppercase tracking-[0.2em] font-black text-brand-navy/40">Scheduled Queue</p>
            <h4 className="text-3xl font-serif text-indigo-600 mt-2">{totalScheduled} <span className="text-xs font-sans text-brand-navy/50 ml-1 font-light">scheduled</span></h4>
            <div className="text-[10px] text-brand-navy/40 mt-3 font-medium">
              Automated timed releases
            </div>
          </div>

          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-orange-50 rounded-bl-full flex items-center justify-center transition-transform group-hover:scale-110">
              <AlertCircle className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-[9px] uppercase tracking-[0.2em] font-black text-brand-navy/40">Saved Drafts</p>
            <h4 className="text-3xl font-serif text-orange-600 mt-2">{totalDrafts} <span className="text-xs font-sans text-brand-navy/50 ml-1 font-light">drafts</span></h4>
            <div className="text-[10px] text-brand-navy/40 mt-3 font-medium">
              In-progress publications
            </div>
          </div>

          <div className="bg-white p-6 border border-brand-navy/5 rounded-sm shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-brand-navy/5 rounded-bl-full flex items-center justify-center transition-transform group-hover:scale-110">
              <Globe className="w-5 h-5 text-brand-navy/30" />
            </div>
            <p className="text-[9px] uppercase tracking-[0.2em] font-black text-brand-navy/40">Editorial Topics</p>
            <h4 className="text-3xl font-serif text-brand-navy mt-2">{totalCategoriesCount}</h4>
            <div className="text-[10px] text-brand-navy/40 mt-3 font-medium">
              Targeted practice categories
            </div>
          </div>
        </div>

        {/* Filters and List */}
        <div className="bg-white rounded-sm border border-brand-navy/5 shadow-sm overflow-hidden">
          {/* Controls Bar */}
          <div className="p-6 border-b border-brand-navy/5 bg-white/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-navy/35" />
              <input
                type="text"
                placeholder="Search publications..."
                value={blogSearchQuery}
                onChange={e => setBlogSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-brand-navy/[0.02] border border-brand-navy/10 rounded-sm focus:border-brand-gold outline-none text-xs transition-all font-light"
              />
            </div>

            {/* Category and Status Filters */}
            <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
              <select
                value={blogSelectedCategory}
                onChange={e => setBlogSelectedCategory(e.target.value)}
                className="px-4 py-2 bg-brand-navy/[0.02] border border-brand-navy/10 rounded-sm focus:border-brand-gold outline-none text-xs text-brand-navy font-light cursor-pointer"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>{getCategoryTranslation(cat, i18n.language, firestoreServices)}</option>
                ))}
              </select>

              <select
                value={blogSelectedStatus}
                onChange={e => setBlogSelectedStatus(e.target.value as any)}
                className="px-4 py-2 bg-brand-navy/[0.02] border border-brand-navy/10 rounded-sm focus:border-brand-gold outline-none text-xs text-brand-navy font-light cursor-pointer"
              >
                <option value="">All Statuses ({mergedPosts.length})</option>
                <option value="published">Only Published ({totalPublished})</option>
                <option value="scheduled">Only Scheduled ({totalScheduled})</option>
                <option value="draft">Only Drafts ({totalDrafts})</option>
              </select>

              { (blogSearchQuery || blogSelectedCategory || blogSelectedStatus) && (
                <button
                  onClick={() => { setBlogSearchQuery(''); setBlogSelectedCategory(''); setBlogSelectedStatus(''); }}
                  className="px-4 py-2 border border-brand-navy/10 hover:border-brand-gold hover:text-white transition-colors text-brand-navy text-xs font-bold rounded-sm uppercase tracking-wider cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Publications Table */}
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-navy/[0.02] border-b border-brand-navy/5 font-sans">
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 pl-6 font-sans">Article Information</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Category</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Language</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Author</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Publish Date</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Views / Okunma</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 font-sans">Status</th>
                  <th className="p-4 text-[9px] uppercase tracking-[0.15em] font-black text-brand-navy/55 text-right pr-6 font-sans">Management Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy/[0.03]">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-brand-navy/40 text-xs font-light">
                      No publication match your search filters.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map(post => {
                    const titleText = getPostTitle(post);
                    const excerptText = getPostExcerpt(post);
                    const isSystemMock = MOCK_BLOG.some(p => p.id === post.id) && !firestoreBlog.some(p => p.id === post.id);
                    const isDraft = (post as any).status === 'draft';
                    const isScheduled = (post as any).status === 'scheduled';

                    return (
                      <tr key={post.id} className="hover:bg-brand-navy/[0.01] transition-colors group">
                        <td className="p-4 pl-6 max-w-sm">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-10 bg-brand-navy/5 rounded-sm overflow-hidden border border-brand-navy/5 flex-shrink-0">
                              <img
                                src={post.image || "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80"}
                                alt=""
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-serif text-brand-navy text-xs font-bold truncate group-hover:text-brand-gold transition-colors">{titleText}</h5>
                              <p className="text-[10px] text-brand-navy/40 font-light truncate mt-0.5">{excerptText}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 bg-brand-gold/10 text-brand-navy text-[10px] font-medium tracking-wide rounded-sm border border-brand-gold/15">
                            {getCategoryTranslation(post.category, i18n.language, firestoreServices)}
                          </span>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 bg-brand-navy/5 text-brand-navy/85 text-[10px] font-bold tracking-wider rounded-sm border border-brand-navy/10 uppercase">
                            {post.language ? post.language.toUpperCase() : 'TR'}
                          </span>
                        </td>
                        <td className="p-4 text-[11px] font-medium text-brand-navy/60 whitespace-nowrap">
                          {findTeamMember(post.authorId, teamMembers)?.name || post.authorId || 'Anonymous'}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          {isScheduled && post.publishAt ? (
                            <div className="space-y-0.5">
                              <div className="font-mono text-[10px] text-indigo-700 font-bold flex items-center gap-1">
                                <Clock className="w-3 h-3 text-indigo-500" />
                                {new Date(post.publishAt).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                              </div>
                              <div className="text-[9px] font-mono text-indigo-500/70">
                                {new Date(post.publishAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          ) : (
                            <span className="font-mono text-[10px] text-brand-navy/50">
                              {formatDateDMY(post.date)}
                            </span>
                          )}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-brand-navy/70">
                            <Eye className="w-3.5 h-3.5 text-brand-navy/30" strokeWidth={2.5} />
                            <span>{post.views || 0}</span>
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          {isDraft ? (
                            <span className="text-[8.5px] uppercase tracking-widest font-black text-orange-600 bg-orange-100/50 px-2 py-1 rounded-sm border border-orange-200/50 flex items-center gap-1.5 w-max">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                              TASLAK (DRAFT)
                            </span>
                          ) : isScheduled ? (
                            <div className="space-y-1">
                              <span className="text-[8.5px] uppercase tracking-widest font-black text-indigo-700 bg-indigo-50 px-2 py-1 rounded-sm border border-indigo-200 flex items-center gap-1.5 w-max">
                                <Clock className="w-3 h-3 text-indigo-600" />
                                ZAMANLANDI
                              </span>
                              {post.publishAt && (
                                <p className="text-[8px] font-mono text-indigo-900/60">
                                  {new Date(post.publishAt).toLocaleDateString('tr-TR')} {new Date(post.publishAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              )}
                            </div>
                          ) : isSystemMock ? (
                            <span className="text-[9px] uppercase tracking-widest font-black text-brand-navy/30 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-navy/30" />
                              System Built-in
                            </span>
                          ) : (
                            <span className="text-[9.5px] uppercase tracking-widest font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-sm border border-emerald-200/50 flex items-center gap-1.5 w-max">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Yayınlandı
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right pr-6 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/blog/${getPostSlug(post)}/`}
                              target="_blank"
                              className="p-2 text-brand-navy/40 hover:text-brand-navy transition-colors bg-brand-navy/5 hover:bg-brand-navy/10 rounded-sm inline-block"
                              title="Live Preview"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              onClick={() => openSerpPreviewModal(post)}
                              className="p-2 text-brand-navy/40 hover:text-blue-600 transition-colors bg-blue-50/80 hover:bg-blue-100 rounded-sm cursor-pointer"
                              title="Google SERP Search Snippet Preview"
                            >
                              <Search className="w-3.5 h-3.5 text-blue-600" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedSharePost(post);
                                setCopiedField(null);
                              }}
                              className="p-2 text-brand-navy/40 hover:text-brand-gold transition-colors bg-brand-gold/5 hover:bg-brand-gold/10 rounded-sm cursor-pointer"
                              title="Prepare Social Distribution Share"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingBlogPost(post);
                                setIsBlogFormOpen(true);
                              }}
                              className="p-2 text-brand-navy/40 hover:text-brand-gold transition-colors bg-brand-navy/5 hover:bg-brand-navy/10 rounded-sm cursor-pointer"
                              title="Edit in CMS"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteBlogPost(post.id)}
                              disabled={isSystemMock}
                              className={`p-2 rounded-sm transition-colors ${
                                isSystemMock 
                                  ? 'text-brand-navy/10 cursor-not-allowed bg-transparent' 
                                  : 'text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer'
                              }`}
                              title={isSystemMock ? "System articles cannot be deleted" : "Delete from database"}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* URL Slug Management Section */}
        <div className="bg-white border border-brand-navy/5 rounded-sm shadow-sm p-8 space-y-6">
          <div className="border-b border-brand-navy/5 pb-6">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-brand-gold" />
              <h3 className="text-xs uppercase tracking-[0.2em] font-black text-brand-navy">Blog URL Bağlantı & Slug Yönetim Paneli</h3>
            </div>
            <p className="text-[11px] text-brand-navy/50 leading-relaxed mt-1">
              Makalelerinizin web tarayıcısındaki adreslerini (URL slug) doğrudan buradan düzenleyebilirsiniz. Bu işlem SEO bütünlüğü ve kalıcı bağlantılar (canonical URLs) için son derece önemlidir.
            </p>
          </div>

          {slugSaveSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-sm flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{slugSaveSuccess}</span>
            </div>
          )}

          {slugSaveError && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm flex items-center gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>{slugSaveError}</span>
            </div>
          )}

          <div className="border border-brand-navy/5 rounded-sm overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-offwhite text-[9px] uppercase tracking-widest font-black text-brand-navy/60 border-b border-brand-navy/5">
                    <th className="p-4 pl-6">Makale Başlığı</th>
                    <th className="p-4">Dil</th>
                    <th className="p-4">Mevcut Bağlantı (Slug)</th>
                    <th className="p-4">Yeni URL Slug Girişi</th>
                    <th className="p-4 pr-6 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-navy/5 text-xs">
                  {firestoreBlog.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-xs text-brand-navy/40 italic bg-white">
                        Sistemde kayıtlı blog yazısı bulunamadı. Yeni bir makale oluşturun.
                      </td>
                    </tr>
                  ) : (
                    firestoreBlog.map((post) => {
                      const postId = post.id;
                      const title = getPostTitle(post);
                      const currentSlug = post.slug || getPostSlug(post);
                      const isEditing = editingSlugs[postId] !== undefined;
                      const editedValue = isEditing ? editingSlugs[postId] : currentSlug;

                      return (
                        <tr key={postId} className="hover:bg-brand-offwhite/50 transition-colors">
                          <td className="p-4 pl-6 font-bold text-brand-navy max-w-[200px] truncate">
                            {title}
                          </td>
                          <td className="p-4">
                            <span className="inline-block text-[8px] uppercase tracking-wider bg-brand-navy/5 px-2 py-0.5 rounded text-brand-navy/60 font-bold border border-brand-navy/10">
                              {(post.language || 'tr').toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-[10px] text-brand-navy/60">
                            <span className="bg-brand-navy/[0.02] px-2 py-1 rounded border border-brand-navy/5">
                              /{currentSlug}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              <input
                                type="text"
                                value={editedValue}
                                onChange={(e) => {
                                  const val = e.target.value.toLowerCase().replace(/\s+/g, '-');
                                  setEditingSlugs(prev => ({ ...prev, [postId]: val }));
                                }}
                                className="w-full max-w-[280px] bg-white border border-brand-navy/10 px-3 py-1.5 font-mono text-[11px] text-brand-navy focus:border-brand-gold outline-none transition-all"
                                placeholder="yeni-url-slug"
                              />
                              {isEditing && editedValue !== currentSlug && (
                                <div className="space-y-0.5">
                                  <p className="text-[9px] text-brand-gold font-bold">
                                    Yeni adres: <span className="font-mono">/blog/{editedValue}/</span>
                                  </p>
                                  {/^\d+$/.test(editedValue) && (
                                    <p className="text-[9px] text-red-600 font-bold">
                                      ⚠️ Slug cannot be numeric only.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4 pr-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {isEditing && editedValue !== currentSlug ? (
                                <>
                                  <button
                                    onClick={() => {
                                      setEditingSlugs(prev => {
                                        const next = { ...prev };
                                        delete next[postId];
                                        return next;
                                      });
                                    }}
                                    className="px-3 py-1.5 text-[9px] uppercase tracking-widest font-black text-brand-navy/50 hover:text-brand-navy hover:bg-brand-navy/5 transition-colors"
                                  >
                                    Vazgeç
                                  </button>
                                  <button
                                    onClick={() => handleUpdateSlug(postId, editedValue)}
                                    disabled={isUpdatingSlug === postId}
                                    className="bg-brand-navy hover:bg-brand-gold text-white hover:text-brand-navy px-4 py-1.5 text-[9px] uppercase tracking-widest font-black transition-colors"
                                  >
                                    {isUpdatingSlug === postId ? 'Güncelleniyor...' : 'Güncelle'}
                                  </button>
                                </>
                              ) : (
                                <span className="text-[9px] text-brand-navy/30 italic">Değişiklik yok</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Share Generator Modal Popup */}
        <AnimatePresence>
          {selectedSharePost && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div 
                className="absolute inset-0 bg-brand-navy/70 backdrop-blur-sm"
                onClick={() => setSelectedSharePost(null)}
              />
              <div className="relative w-full max-w-2xl bg-brand-offwhite rounded-sm shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-brand-gold/20 z-10 text-left">
                {/* Header */}
                <div className="p-5 bg-white border-b border-theme-border flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-brand-gold/10 rounded-sm text-brand-gold">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm uppercase tracking-widest font-black text-brand-navy">
                        Instant Social Copywriter Hub
                      </h3>
                      <p className="text-[10px] text-brand-navy/40 font-light mt-0.5">Quickly distribute legal publications to public feeds</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedSharePost(null)}
                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  >
                    <CloseIcon className="w-5 h-5 text-brand-navy" />
                  </button>
                </div>

                {/* Body Content */}
                <div className="p-6 overflow-y-auto space-y-6 bg-brand-offwhite">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-black text-brand-gold">Target Article</span>
                    <h4 className="font-serif text-brand-navy text-md mt-1 font-bold">
                      {getPostTitle(selectedSharePost)}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* LinkedIn Card */}
                    <div className="bg-white p-5 border border-brand-navy/5 rounded-sm space-y-3 shadow-inner">
                      <div className="flex justify-between items-center border-b border-brand-navy/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[0.2em] font-black text-[#0077B5] flex items-center gap-1">
                          LinkedIn Professional Draft
                        </span>
                        <button
                          onClick={() => {
                            const title = getPostTitle(selectedSharePost);
                            const excerpt = getPostExcerpt(selectedSharePost);
                            const text = `💼 Hukuki Gelişmeler & Sektörel Analizler\n\nSizler için derlediğimiz güncel makalemiz yayınlandı: "${title}"\n\n"${excerpt}"\n\nResen Hukuk & Danışmanlık uzman kadrosu tarafından hazırlanan bu analizin detaylarını okumak için web sitemizi ziyaret edebilirsiniz.\n\n🔗 Okumak için tıklayın: https://resenlegal.com/blog/${getPostSlug(selectedSharePost)}/\n\n#resenlegal #hukuk #danismanlik #kurumsal #${selectedSharePost.category?.replace(/\s+/g, '')}`;
                            navigator.clipboard.writeText(text);
                            setCopiedField('linkedin');
                          }}
                          className="px-3 py-1 bg-brand-navy/5 hover:bg-brand-gold hover:text-white transition-all text-[9.5px] font-black tracking-widest uppercase rounded-sm cursor-pointer"
                        >
                          {copiedField === 'linkedin' ? 'Copied ✅' : 'Copy Post'}
                        </button>
                      </div>
                      <pre className="text-xs bg-brand-navy/[0.01] p-3 rounded-sm text-brand-navy/85 font-sans whitespace-pre-wrap leading-relaxed select-all">
                        {`💼 Hukuki Gelişmeler & Sektörel Analizler\n\nSizler için derlediğimiz güncel makalemiz yayınlandı: "${getPostTitle(selectedSharePost)}"\n\n"${getPostExcerpt(selectedSharePost)}"\n\nResen Hukuk & Danışmanlık uzman kadrosu tarafından hazırlanan bu analizin detaylarını okumak için web sitemizi ziyaret edebilirsiniz.\n\n🔗 Okumak için tıklayın: https://resenlegal.com/blog/${getPostSlug(selectedSharePost)}/\n\n#resenlegal #hukuk #danismanlik #kurumsal #${selectedSharePost.category?.replace(/\s+/g, '')}`}
                      </pre>
                    </div>

                    {/* X Twitter Card */}
                    <div className="bg-white p-5 border border-brand-navy/5 rounded-sm space-y-3 shadow-inner">
                      <div className="flex justify-between items-center border-b border-brand-navy/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[0.2em] font-black text-black flex items-center gap-1">
                          X (Twitter) Short Feed Draft
                        </span>
                        <button
                          onClick={() => {
                            const title = getPostTitle(selectedSharePost);
                            const excerpt = getPostExcerpt(selectedSharePost);
                            const text = `⚖️ Yeni Makale: "${title}"\n\n${excerpt.substring(0, 110)}...\n\nOkumak için tıklayın:\n🔗 https://resenlegal.com/blog/${getPostSlug(selectedSharePost)}/\n\n#resenlegal #hukuk #${selectedSharePost.category?.replace(/\s+/g, '')}`;
                            navigator.clipboard.writeText(text);
                            setCopiedField('twitter');
                          }}
                          className="px-3 py-1 bg-brand-navy/5 hover:bg-brand-gold hover:text-white transition-all text-[9.5px] font-black tracking-widest uppercase rounded-sm cursor-pointer"
                        >
                          {copiedField === 'twitter' ? 'Copied ✅' : 'Copy Post'}
                        </button>
                      </div>
                      <pre className="text-xs bg-brand-navy/[0.01] p-3 rounded-sm text-brand-navy/85 font-sans whitespace-pre-wrap leading-relaxed select-all">
                        {`⚖️ Yeni Makale: "${getPostTitle(selectedSharePost)}"\n\n${getPostExcerpt(selectedSharePost).substring(0, 110)}...\n\nOkumak için tıklayın:\n🔗 https://resenlegal.com/blog/${getPostSlug(selectedSharePost)}/\n\n#resenlegal #hukuk #${selectedSharePost.category?.replace(/\s+/g, '')}`}
                      </pre>
                    </div>
                  </div>
                </div>

                {/* Footer close */}
                <div className="p-4 bg-white border-t border-theme-border flex justify-end">
                  <button
                    onClick={() => setSelectedSharePost(null)}
                    className="px-6 py-2 bg-brand-navy text-white text-xs uppercase tracking-widest font-black hover:bg-brand-gold transition-all cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderOverview = () => (

    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm relative group overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/5 -mr-8 -mt-8 rounded-full transition-transform group-hover:scale-110" />
          <div className="flex items-center justify-between mb-4 relative">
            <MessageSquare className="w-6 h-6 text-brand-gold" />
            <span className={cn(
              "text-[9px] uppercase tracking-widest font-black px-2 py-1",
              inquiriesError ? "text-red-600 bg-red-50" : "text-green-600 bg-green-50"
            )}>
              {inquiriesError ? "Sync Error" : "Online"}
            </span>
          </div>
          <div className="text-3xl font-serif text-brand-navy group-hover:text-brand-gold transition-colors">
            {inquiriesLoading ? '...' : inquiries.length}
          </div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 mt-1">Inquiries</div>
        </div>
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm relative group overflow-hidden">
          <div className="flex items-center justify-between mb-4 relative">
            <FileText className="w-6 h-6 text-brand-gold" />
          </div>
          <div className="text-3xl font-serif text-brand-navy group-hover:text-brand-gold transition-colors">{firestoreBlog.length + MOCK_BLOG.length}</div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 mt-1">Blog Articles</div>
        </div>
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm relative group overflow-hidden">
          <div className="flex items-center justify-between mb-4 relative">
            <Users className="w-6 h-6 text-brand-gold" />
          </div>
          <div className="text-3xl font-serif text-brand-navy group-hover:text-brand-gold transition-colors">{firestoreTeam.length + MOCK_TEAM.length}</div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 mt-1">Team Roster</div>
        </div>
        <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm relative group overflow-hidden cursor-pointer" onClick={() => setActiveTab('blog')}>
          <div className="flex items-center justify-between mb-4 relative">
            <Eye className="w-6 h-6 text-brand-gold" />
          </div>
          <div className="text-3xl font-serif text-brand-navy group-hover:text-brand-gold transition-colors">{totalViews}</div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 mt-1">Total Article Views</div>
        </div>
        <div className="bg-brand-gold p-8 border border-brand-gold/5 rounded-sm shadow-xl relative group overflow-hidden cursor-pointer" onClick={() => setActiveTab('ai')}>
          <div className="flex items-center justify-between mb-4 relative">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-serif text-white">AI Hub</div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-white/60 mt-1">Assistant Active</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-brand-navy/5 rounded-sm shadow-sm overflow-hidden">
          <div className="p-6 border-b border-brand-navy/5 flex items-center justify-between">
            <h3 className="text-sm uppercase tracking-[0.2em] font-black text-brand-navy">Recent Interaction Stream</h3>
            <button onClick={() => setActiveTab('messages')} className="text-[10px] uppercase tracking-widest font-black text-brand-gold hover:underline">View CRM</button>
          </div>
          <div className="divide-y divide-brand-navy/5">
            {inquiries.slice(0, 5).map((msg: any) => (
              <div key={msg.id} className="p-6 flex items-center justify-between hover:bg-brand-offwhite transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-offwhite flex items-center justify-center text-brand-navy text-[10px] font-bold">
                    {msg.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-brand-navy">{msg.name}</div>
                    <div className="text-[10px] text-brand-navy/60 uppercase tracking-widest font-bold">{msg.department} • <span className="opacity-40">{msg.createdAt?.toDate().toLocaleDateString()}</span></div>
                  </div>
                </div>
                <button onClick={() => setActiveTab('messages')} className="p-2 text-brand-navy/20 hover:text-brand-gold transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
            {inquiries.length === 0 && (
              <div className="p-12 text-center text-brand-navy/40 text-xs font-light italic">
                Awaiting new client interactions...
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-brand-navy p-8 rounded-sm shadow-xl text-white">
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-black mb-6 opacity-40">Quick Management</h4>
            <div className="space-y-4">
              <Link to="/blog/?admin=true" className="flex items-center justify-between p-4 bg-white/5 hover:bg-brand-gold transition-all rounded-sm group">
                <span className="text-[10px] uppercase tracking-widest font-black">Publish Article</span>
                <Plus className="w-4 h-4 text-brand-gold group-hover:text-white" />
              </Link>
              <button 
                onClick={() => setActiveTab('settings')}
                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-brand-gold transition-all rounded-sm group"
              >
                <span className="text-[10px] uppercase tracking-widest font-black">Update SEO</span>
                <Globe className="w-4 h-4 text-brand-gold group-hover:text-white" />
              </button>
              <button 
                onClick={() => setActiveTab('ai')}
                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-brand-gold transition-all rounded-sm group"
              >
                <span className="text-[10px] uppercase tracking-widest font-black">Legal AI Tools</span>
                <Sparkles className="w-4 h-4 text-brand-gold group-hover:text-white" />
              </button>
            </div>
          </div>

          <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm">
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-black mb-4 text-brand-navy/40">Portal Status</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-brand-navy">Core System</span>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-brand-navy">Gemini AI Engine</span>
                <span className="w-2 h-2 rounded-full bg-green-500" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-brand-navy">Firestore Sync</span>
                <span className="w-2 h-2 rounded-full bg-green-500" />
              </div>
            </div>
          </div>

          {topArticles.length > 0 && (
            <div className="bg-white p-8 border border-brand-navy/5 rounded-sm shadow-sm">
              <h4 className="text-[10px] uppercase tracking-[0.3em] font-black mb-4 text-brand-navy/40">Top Performing Insights</h4>
              <div className="space-y-4">
                {topArticles.map(post => (
                  <div key={post.id} className="flex items-center justify-between gap-3 group/item">
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-brand-navy truncate group-hover/item:text-brand-gold transition-colors">
                        {getTranslation(post.title, i18n.language, post.language)}
                      </div>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-brand-navy/40">
                        {getCategoryTranslation(post.category, i18n.language, firestoreServices)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-brand-navy/70 whitespace-nowrap">
                      <Eye className="w-3.5 h-3.5 text-brand-navy/30" strokeWidth={2.5} />
                      <span>{post.views || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white border border-brand-navy/5 rounded-sm shadow-sm overflow-hidden">
      <div className="p-8 border-b border-brand-navy/5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">Client Inquiries</h3>
          <div className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">
            {inquiries.length} Messages Found
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        {inquiriesLoading ? (
          <div className="p-24 text-center">
            <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-xs uppercase tracking-widest font-bold text-brand-navy/40">Synchronizing Inquiries...</p>
          </div>
        ) : inquiriesError ? (
          <div className="p-24 text-center">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-4" />
            <p className="text-sm text-red-600 font-bold mb-2">Sync Permission Error</p>
            <p className="text-[10px] text-brand-navy/40 uppercase tracking-widest max-w-xs mx-auto">
              The system encountered a permission restriction. Please verify your administrative credentials or check firestore rules.
            </p>
            <div className="mt-4 p-4 bg-red-50 text-[9px] font-mono text-red-500 rounded-sm">
              {inquiriesError}
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-offwhite border-b border-brand-navy/5">
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-brand-navy/60">Sender</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-brand-navy/60">Subject</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-brand-navy/60">Date</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-brand-navy/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/5">
              {inquiries.map((msg: any) => (
                <tr key={msg.id} className="hover:bg-brand-offwhite transition-colors group">
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-brand-navy">{msg.name}</div>
                    <div className="text-[10px] text-brand-navy/60 flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {msg.email}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-[10px] uppercase tracking-widest font-bold text-brand-gold mb-1">{msg.department || 'General'}</div>
                    <p className="text-xs text-brand-navy/60 line-clamp-1 max-w-md italic">"{msg.message}"</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-brand-navy/60 text-xs">
                      <Clock className="w-3.5 h-3.5" />
                      {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleString() : 'Recent submission...'}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => summarizeInquiry(msg.message)}
                        disabled={isSubmitting}
                        className="p-2 text-brand-gold hover:bg-brand-gold/10 rounded-sm transition-all"
                        title="AI Summarize"
                      >
                        <Sparkles className={`w-4 h-4 ${isSubmitting ? 'animate-pulse' : ''}`} />
                      </button>
                      <button 
                        onClick={() => alert(`Full Message from ${msg.name}:\n\n${msg.message}`)}
                        className="p-2 text-brand-navy/40 hover:text-brand-gold transition-colors"
                        title="Read Message"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteInquiry(msg.id)}
                        className="p-2 text-brand-navy/40 hover:text-red-600 transition-colors"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!inquiriesLoading && !inquiriesError && inquiries.length === 0 && (
          <div className="p-24 text-center">
            <div className="w-16 h-16 bg-brand-offwhite rounded-full flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-brand-navy/20" />
            </div>
            <p className="text-sm text-brand-navy/40 italic font-light">Inbox is currently empty.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderTeam = () => {
    const handleSaveMember = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      const formData = new FormData(e.target as HTMLFormElement);
      const memberData = {
        name: formData.get('name'),
        role: { en: formData.get('role_en'), tr: formData.get('role_tr') },
        bio: { en: formData.get('bio_en'), tr: formData.get('bio_tr') },
        image: formData.get('image'),
        email: formData.get('email'),
        social: {
          linkedin: formData.get('linkedin'),
          twitter: formData.get('twitter')
        },
        order: Number(formData.get('order')) || 0
      };

      try {
        if (editingMember?.id) {
          await setDoc(doc(db, 'team', editingMember.id), memberData, { merge: true });
          await logActivity('UPDATE', 'team', editingMember.id);
        } else {
          const docRef = await addDoc(collection(db, 'team'), memberData);
          await logActivity('CREATE', 'team', docRef.id);
        }
        setEditingMember(null);
        setIsAddingMember(false);
      } catch (err) {
        console.error("Save team failed:", err);
      } finally {
        setIsSubmitting(false);
      }
    };

    const deleteMember = async (id: string) => {
      if (!window.confirm("Remove this team member?")) return;
      try {
        await deleteDoc(doc(db, 'team', id));
        await logActivity('DELETE', 'team', id);
      } catch (err) {
        console.error("Delete team failed:", err);
      }
    };

    if (isAddingMember || editingMember) {
      const initial = editingMember || { 
        name: '', 
        role: { en: '', tr: '' }, 
        bio: { en: '', tr: '' }, 
        image: '', 
        email: '',
        social: { linkedin: '', twitter: '' },
        order: firestoreTeam.length
      };

      return (
        <div className="max-w-4xl bg-white border border-brand-navy/5 rounded-sm shadow-xl p-12">
          <div className="flex items-center justify-between mb-12">
            <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">
              {editingMember ? 'Modify Partner Profile' : 'Register New Partner'}
            </h3>
            <button onClick={() => {setEditingMember(null); setIsAddingMember(false);}} className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 hover:text-brand-navy flex items-center gap-2">
              <ArrowLeft className="w-3 h-3" /> Cancel
            </button>
          </div>
          
          <form onSubmit={handleSaveMember} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Full Name</label>
                <input name="name" defaultValue={initial.name} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Role (EN)</label>
                  <input name="role_en" defaultValue={initial.role?.en} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Role (TR)</label>
                  <input name="role_tr" defaultValue={initial.role?.tr} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Image URL</label>
                <input name="image" defaultValue={initial.image} required className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Corporate Email</label>
                <input name="email" type="email" placeholder="example@resenlegal.com" defaultValue={initial.email} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">LinkedIn Profile</label>
                  <input name="linkedin" defaultValue={initial.social?.linkedin} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Display Order</label>
                  <input name="order" type="number" defaultValue={initial.order} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy" />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Short Bio (EN)</label>
                <textarea name="bio_en" defaultValue={initial.bio?.en} rows={6} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Short Bio (TR)</label>
                <textarea name="bio_tr" defaultValue={initial.bio?.tr} rows={6} className="w-full bg-brand-offwhite border-none p-4 text-xs font-bold text-brand-navy resize-none" />
              </div>
            </div>

            <div className="md:col-span-2 pt-8">
              <button disabled={isSubmitting} type="submit" className="bg-brand-navy text-white px-10 py-5 text-[10px] uppercase tracking-[0.2em] font-black flex items-center gap-3 hover:bg-brand-gold transition-all shadow-xl">
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Processing...' : 'Deploy Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm uppercase tracking-[0.3em] font-black text-brand-navy">Active Council</h3>
          <button onClick={() => setIsAddingMember(true)} className="bg-brand-gold text-white px-6 py-3 text-[10px] uppercase tracking-widest font-bold hover:bg-brand-navy transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Recruit Associate
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {firestoreTeam.map((member: any) => (
            <div key={member.id} className="bg-white border border-brand-navy/5 rounded-sm p-6 group shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-6 mb-6">
                <div className="w-20 h-20 rounded-sm overflow-hidden shrink-0 border-2 border-brand-navy/5">
                  <img src={member.image || null} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-sm font-bold text-brand-navy">{member.name}</div>
                  <div className="text-[10px] uppercase tracking-widest text-brand-gold font-bold mt-1">
                    {member.role?.en}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-4 border-t border-brand-navy/5">
                <button onClick={() => setEditingMember(member)} className="flex-grow py-2 text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 hover:text-white hover:bg-brand-navy transition-all border border-brand-navy/10 rounded-sm">
                  Edit
                </button>
                <button onClick={() => deleteMember(member.id)} className="px-4 py-2 text-[10px] uppercase tracking-widest font-bold text-red-400 hover:text-white hover:bg-red-600 transition-all border border-red-600/10 rounded-sm">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}

          {/* Initial Members - Now Editable */}
          {MOCK_TEAM.filter(mt => !firestoreTeam.find((ft:any) => ft.id === mt.id || ft.name.toLowerCase() === mt.name.toLowerCase())).map((member: any) => (
            <div key={member.id} className="bg-white/50 border border-dashed border-brand-navy/10 rounded-sm p-6 group opacity-80 hover:opacity-100 transition-all">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-sm overflow-hidden shrink-0 grayscale opacity-50">
                  <img src={member.image || null} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-navy/50">{member.name}</div>
                  <div className="text-[9px] uppercase tracking-widest text-brand-gold/50 font-bold">
                    {member.role?.en || member.role}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-4 border-t border-brand-navy/10">
                <button 
                  onClick={() => setEditingMember(member)} // Keep ID to update/override existing mock member securely in Firestore
                  className="flex-grow py-2 text-[9px] uppercase tracking-widest font-black text-brand-navy/30 hover:text-brand-navy hover:border-brand-navy transition-all border border-transparent rounded-sm"
                >
                  Edit Initial Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-navy flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-brand-navy flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-brand-offwhite p-12 rounded-sm shadow-2xl space-y-8"
        >
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-brand-navy flex items-center justify-center rounded-sm mx-auto">
              <Shield className="w-8 h-8 text-brand-gold" />
            </div>
            <h1 className="text-2xl font-serif text-brand-navy">Management Portal</h1>
            <p className="text-xs uppercase tracking-widest font-bold opacity-60 text-brand-navy">
              Authorized Personnel Only
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 text-[10px] uppercase tracking-widest font-bold text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={isSubmitting}
            className="w-full py-4 bg-brand-navy text-white text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-3 hover:bg-brand-gold transition-all disabled:opacity-50 shadow-lg"
          >
            <LogIn className="w-4 h-4" />
            {isSubmitting ? 'Authenticating...' : 'Secure Login'}
          </button>

          <Link 
            to="/" 
            className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest font-bold text-brand-navy/60 hover:text-brand-navy transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            Return to Public Site
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-offwhite flex flex-col md:flex-row font-sans selection:bg-brand-gold/20">
      {/* Sidebar - Enhanced & Dynamic */}
      <aside className="w-full md:w-72 bg-brand-navy text-white md:min-h-screen flex flex-col border-r border-white/5 z-20">
        <div 
          onClick={() => setActiveTab('overview')}
          className="p-8 pb-4 flex items-center gap-4 cursor-pointer group transition-all"
        >
          <div className="w-10 h-10 bg-brand-gold flex items-center justify-center rounded-sm group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6 text-brand-navy" />
          </div>
          <div>
            <div className="text-lg font-serif tracking-tight text-white group-hover:text-brand-gold transition-colors">Resen Gate</div>
            <div className="text-[9px] uppercase tracking-widest font-black opacity-30">Management Node</div>
          </div>
        </div>

        <nav className="flex-grow p-4 space-y-1.5 mt-8">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'messages', icon: MessageSquare, label: 'Inquiries', badge: inquiries.length },
            { id: 'blog', icon: FileText, label: 'Blog Articles' },
            { id: 'studio', icon: Sparkles, label: 'Makale Stüdyosu' },
            { id: 'seo', icon: ShieldCheck, label: 'SEO Health' },
            { id: 'ai', icon: Sparkles, label: 'Legal AI Hub' },
            { id: 'team', icon: Users, label: 'Team Profile' },
            { id: 'services', icon: Briefcase, label: 'Service Catalog' },
            { id: 'logs', icon: Activity, label: 'Audit Logs' },
            { id: 'settings', icon: SettingsIcon, label: 'System Settings' },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-3.5 rounded-sm text-[11px] uppercase tracking-[0.15em] font-black transition-all group relative",
                activeTab === item.id 
                  ? "bg-brand-gold text-white shadow-xl shadow-brand-gold/10" 
                  : "text-white/40 hover:text-white hover:bg-white/[0.03]"
              )}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full" 
                />
              )}
              <item.icon className={cn(
                "w-4 h-4 transition-all",
                activeTab === item.id ? "text-white scale-110" : "text-brand-gold group-hover:scale-110"
              )} />
              {item.label}
              {item.badge ? (
                <span className={cn(
                  "ml-auto px-1.5 py-0.5 rounded-sm text-[8px] font-black",
                  activeTab === item.id ? "bg-white/20" : "bg-brand-gold/10 text-brand-gold"
                )}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="p-8 pt-4 border-t border-white/5 space-y-6">
          <div className="flex flex-col gap-3">
            <Link to="/" className="flex items-center gap-3 text-[9px] text-white/30 hover:text-brand-gold transition-colors uppercase tracking-[0.2em] font-black">
              <ExternalLink className="w-3 h-3" />
              Public Environment
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-3 text-[9px] text-red-400/60 hover:text-red-400 transition-colors uppercase tracking-[0.2em] font-black">
              <LogOut className="w-3 h-3" />
              Terminate Session
            </button>
          </div>
          
          <div className="p-4 bg-white/5 rounded-sm border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-3 h-3 text-brand-gold" />
              <span className="text-[9px] uppercase tracking-widest font-black text-white/40">Secure Status</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[8px] uppercase tracking-widest font-bold text-white/60">Live Synchronized</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col min-h-screen relative z-10 overflow-hidden">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-brand-navy/5 p-8 md:px-16 flex flex-col md:flex-row md:items-center justify-between gap-6 sticky top-0 z-30">
          <div>
            <h2 className="text-3xl font-serif text-brand-navy capitalize tracking-tight flex items-center gap-4">
              {activeTab === 'studio' ? 'Makale Stüdyosu' : activeTab}
              {(activeTab === 'ai' || activeTab === 'studio') && <Sparkles className="w-6 h-6 text-brand-gold" />}
            </h2>
            <div className="flex items-center gap-3 mt-1.5 ">
              <div className="h-[1px] w-8 bg-brand-gold/30" />
              <p className="text-brand-navy/30 text-[9px] uppercase tracking-[0.3em] font-black">Firm Governance Portal</p>
            </div>
          </div>
          
            <div className="flex flex-wrap items-center gap-4 md:gap-6">
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleExportFirestoreBackup}
                  disabled={isExportingBackup}
                  title="Download Full Backup (.json)"
                  className="px-4 py-2.5 bg-brand-navy text-white hover:bg-brand-gold transition-colors rounded-sm text-[10px] uppercase tracking-[0.15em] font-black inline-flex items-center gap-2 disabled:opacity-50 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  {isExportingBackup ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isExportingBackup ? 'Yedek Hazırlanıyor...' : 'Tam Yedek İndir (.json)'}</span>
                </button>
              )}
              {user && !user.emailVerified && (
                <div className="flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 rounded-sm">
                  <AlertCircle className="w-3 h-3" />
                  <span className="text-[8px] uppercase tracking-widest font-black">Email Not Verified (Sync restricted)</span>
                </div>
              )}
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest font-black text-brand-navy">{user.displayName}</div>
                <div className="text-[9px] text-brand-navy/40 font-bold uppercase tracking-widest mt-1">
                  {isAdmin ? 'Senior Admin' : 'Unauthorized User'}
                </div>
              </div>
            <div className="w-12 h-12 rounded-sm border border-brand-navy/10 overflow-hidden shadow-inner p-1 bg-white">
               {user.photoURL ? (
                 <img src={user.photoURL} alt="Admin" className="w-full h-full object-cover rounded-sm" />
               ) : (
                 <div className="w-full h-full bg-brand-navy flex items-center justify-center text-brand-gold text-xs font-black rounded-sm">
                   {user.email?.charAt(0).toUpperCase()}
                 </div>
               )}
            </div>
          </div>
        </header>

        <div className="p-8 md:p-16 flex-grow overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full"
            >
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'messages' && renderMessages()}
              {activeTab === 'ai' && (
                <div className="h-full">
                   <AIAssistant isSubmitting={isSubmitting} logActivity={logActivity} />
                </div>
              )}
              {activeTab === 'team' && renderTeam()}
              {activeTab === 'services' && renderServices()}
              {activeTab === 'logs' && renderLogs()}
              {activeTab === 'settings' && renderSettings()}
              {activeTab === 'blog' && renderBlogDashboard()}
              {activeTab === 'studio' && renderStudio()}
              {activeTab === 'seo' && renderSEOHealth()}
            </motion.div>
          </AnimatePresence>
        </div>
        {/* Import Blog Backup Modal */}
        <AnimatePresence>
          {isImportModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-sm shadow-2xl max-w-2xl w-full border border-brand-navy/10 overflow-hidden flex flex-col max-h-[90vh]"
              >
                {/* Modal Header */}
                <div className="p-6 border-b border-brand-navy/10 flex items-center justify-between bg-brand-navy/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-gold/10 text-brand-gold rounded-sm">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-serif font-bold text-brand-navy">Import Blog Backup</h3>
                      <p className="text-[10px] uppercase tracking-wider text-brand-navy/50 font-bold mt-0.5">
                        Mode: Add Missing Posts Only
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsImportModalOpen(false);
                      setImportPreviewData(null);
                      setImportStatus('idle');
                      setImportError(null);
                    }}
                    className="p-1 text-brand-navy/40 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 overflow-y-auto space-y-6 flex-grow">
                  {importStatus === 'analyzing' && (
                    <div className="py-12 text-center space-y-3">
                      <RefreshCw className="w-8 h-8 text-brand-gold animate-spin mx-auto" />
                      <p className="text-sm font-serif text-brand-navy">Analyzing backup file...</p>
                    </div>
                  )}

                  {importError && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex items-start gap-3 text-xs">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Import Error</p>
                        <p className="mt-1">{importError}</p>
                      </div>
                    </div>
                  )}

                  {importStatus === 'completed' && importResultSummary && (
                    <div className="p-6 bg-green-50 border border-green-200 text-green-800 rounded-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                        <div>
                          <h4 className="font-serif font-bold text-base text-green-900">Import Complete!</h4>
                          <p className="text-xs text-green-700 mt-1">
                            Successfully added <strong>{importResultSummary.importedCount}</strong> new article(s) to Firestore as <strong>Drafts</strong>.
                          </p>
                        </div>
                      </div>
                      {importResultSummary.skippedCount > 0 && (
                        <p className="text-xs text-green-800/80 pt-2 border-t border-green-200">
                          {importResultSummary.skippedCount} article(s) were safely skipped because they already existed or were invalid.
                        </p>
                      )}
                    </div>
                  )}

                  {importStatus !== 'analyzing' && importStatus !== 'completed' && importPreviewData && (
                    <div className="space-y-6">
                      {/* Safety Banner */}
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-sm flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-900 leading-relaxed">
                          <span className="font-bold">Safety Guarantee:</span> Existing Firestore articles will <strong>never</strong> be overwritten or deleted. All imported articles will be saved as <strong>Drafts</strong> for your review before publishing.
                        </div>
                      </div>

                      {/* Summary Stats Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="p-3 bg-brand-navy/5 rounded-sm border border-brand-navy/10">
                          <p className="text-[9px] uppercase tracking-wider font-bold text-brand-navy/50">Total In File</p>
                          <p className="text-xl font-serif font-bold text-brand-navy mt-1">{importPreviewData.totalInFile}</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-sm border border-green-200">
                          <p className="text-[9px] uppercase tracking-wider font-bold text-green-700">New To Import</p>
                          <p className="text-xl font-serif font-bold text-green-800 mt-1">{importPreviewData.newToImport.length}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-sm border border-gray-200">
                          <p className="text-[9px] uppercase tracking-wider font-bold text-gray-500">Already Exist</p>
                          <p className="text-xl font-serif font-bold text-gray-700 mt-1">{importPreviewData.skippedExisting.length}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-sm border border-gray-200">
                          <p className="text-[9px] uppercase tracking-wider font-bold text-gray-500">Invalid / Skipped</p>
                          <p className="text-xl font-serif font-bold text-gray-700 mt-1">{importPreviewData.invalidItems}</p>
                        </div>
                      </div>

                      {/* List of New Articles to Import */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy mb-3 flex items-center justify-between">
                          <span>Articles To Be Added ({importPreviewData.newToImport.length})</span>
                          <span className="text-[10px] text-brand-gold font-semibold uppercase tracking-widest bg-brand-gold/10 px-2 py-0.5 rounded-xs">Default State: Draft</span>
                        </h4>

                        {importPreviewData.newToImport.length === 0 ? (
                          <div className="p-4 bg-gray-50 border border-gray-200 rounded-sm text-center text-xs text-gray-500 italic">
                            No new articles found in this backup file. All items already exist in Firestore.
                          </div>
                        ) : (
                          <div className="max-h-52 overflow-y-auto border border-brand-navy/10 rounded-sm divide-y divide-brand-navy/5">
                            {importPreviewData.newToImport.map((item, idx) => (
                              <div key={idx} className="p-3 bg-white hover:bg-brand-navy/5 transition-colors flex items-center justify-between gap-3 text-xs">
                                <div className="min-w-0 flex-grow">
                                  <p className="font-semibold text-brand-navy truncate">
                                    {getPostTitle(item) || (typeof item.title === 'string' ? item.title : 'Untitled Article')}
                                  </p>
                                  <p className="text-[10px] text-brand-navy/40 font-mono mt-0.5 truncate">
                                    ID: {item.id || 'auto-generated'} | Category: {item.category || 'General'}
                                  </p>
                                </div>
                                <span className="shrink-0 text-[9px] uppercase tracking-widest font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-xs">
                                  Draft
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* List of Skipped Existing Articles */}
                      {importPreviewData.skippedExisting.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy/60 mb-2">
                            Existing Articles Skipped ({importPreviewData.skippedExisting.length})
                          </h4>
                          <div className="max-h-32 overflow-y-auto border border-brand-navy/10 rounded-sm divide-y divide-brand-navy/5 bg-gray-50/50">
                            {importPreviewData.skippedExisting.map((item, idx) => (
                              <div key={idx} className="p-2.5 flex items-center justify-between gap-2 text-[11px] text-brand-navy/60">
                                <span className="truncate">{item.title}</span>
                                <span className="shrink-0 text-[9px] text-gray-500 bg-gray-200/80 px-2 py-0.5 rounded-xs font-mono">
                                  {item.reason}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-brand-navy/10 bg-brand-navy/5 flex items-center justify-end gap-3">
                  {importStatus === 'completed' ? (
                    <button
                      onClick={() => {
                        setIsImportModalOpen(false);
                        setImportPreviewData(null);
                        setImportStatus('idle');
                      }}
                      className="bg-brand-navy text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-brand-gold transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  ) : (
                    <>
                      <button
                        disabled={importStatus === 'importing'}
                        onClick={() => {
                          setIsImportModalOpen(false);
                          setImportPreviewData(null);
                          setImportStatus('idle');
                          setImportError(null);
                        }}
                        className="px-5 py-2.5 text-xs font-bold text-brand-navy/60 hover:text-brand-navy transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      {importPreviewData && importPreviewData.newToImport.length > 0 && (
                        <button
                          disabled={importStatus === 'importing'}
                          onClick={handleExecuteImport}
                          className="bg-brand-navy text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-brand-gold transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {importStatus === 'importing' ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-brand-gold" />
                              Importing...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 text-brand-gold" />
                              Confirm & Import ({importPreviewData.newToImport.length} Articles)
                            </>
                          )}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Google SERP Snippet Preview Modal */}
        <AnimatePresence>
          {isSerpModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-sm shadow-2xl max-w-4xl w-full border border-brand-navy/10 overflow-hidden flex flex-col max-h-[90vh]"
              >
                {/* Modal Header */}
                <div className="p-6 border-b border-brand-navy/10 flex items-center justify-between bg-brand-navy/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-100 text-blue-700 rounded-sm">
                      <Search className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-serif font-bold text-brand-navy">Google SERP Snippet Simulator</h3>
                      <p className="text-[10px] uppercase tracking-wider text-brand-navy/50 font-bold mt-0.5">
                        {serpSelectedPost ? `Selected Article: ${typeof serpSelectedPost.title === 'string' ? serpSelectedPost.title : (serpSelectedPost.title?.tr || serpSelectedPost.title?.en)}` : 'Custom Draft Snippet Optimization'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSerpModalOpen(false);
                      setSerpSaveSuccess(null);
                      setSerpSaveError(null);
                    }}
                    className="p-1.5 text-brand-navy/40 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 overflow-y-auto space-y-6 flex-grow">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Left Form Column */}
                    <div className="md:col-span-6 space-y-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-black text-brand-navy/70 mb-1.5">
                          Select Blog Article
                        </label>
                        <select
                          value={serpSelectedPost?.id || ''}
                          onChange={(e) => handleSelectSerpPost(e.target.value)}
                          className="w-full bg-brand-offwhite border border-brand-navy/10 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                        >
                          <option value="">Custom Input / New Draft Preview</option>
                          {[...firestoreBlog, ...MOCK_BLOG.filter(m => !firestoreBlog.some(f => f.id === m.id))].map(p => {
                            const titleStr = typeof p.title === 'string' ? p.title : (p.title?.tr || p.title?.en || p.id);
                            return (
                              <option key={p.id} value={p.id}>
                                {titleStr}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[10px] uppercase tracking-wider font-black text-brand-navy/70">
                            Search Title ({serpTitle.length} / 60 chars)
                          </label>
                          <span className={cn(
                            "text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider",
                            serpTitle.length >= 40 && serpTitle.length <= 60 
                              ? "bg-green-100 text-green-800" 
                              : serpTitle.length < 40 
                                ? "bg-amber-100 text-amber-800" 
                                : "bg-red-100 text-red-800"
                          )}>
                            {serpTitle.length >= 40 && serpTitle.length <= 60 ? "Optimal Length" : serpTitle.length < 40 ? "Too Short (<40)" : "Truncated (>60)"}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={serpTitle}
                          onChange={(e) => setSerpTitle(e.target.value)}
                          placeholder="e.g. Boşanma Davası Rehberi | Resen Legal"
                          className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[10px] uppercase tracking-wider font-black text-brand-navy/70">
                            Meta Description ({serpMetaDesc.length} / 160 chars)
                          </label>
                          <span className={cn(
                            "text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider",
                            serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 
                              ? "bg-green-100 text-green-800" 
                              : serpMetaDesc.length < 120 
                                ? "bg-amber-100 text-amber-800" 
                                : "bg-red-100 text-red-800"
                          )}>
                            {serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 ? "Optimal Length" : serpMetaDesc.length < 120 ? "Too Short (<120)" : "Truncated (>160)"}
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          value={serpMetaDesc}
                          onChange={(e) => setSerpMetaDesc(e.target.value)}
                          placeholder="Meta description preview snippet..."
                          className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-medium text-brand-navy rounded-sm focus:ring-1 focus:ring-brand-gold focus:outline-none resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-black text-brand-navy/70 mb-1.5">
                          URL Slug
                        </label>
                        <div className="flex items-center">
                          <span className="bg-brand-navy/5 border border-r-0 border-brand-navy/15 p-2.5 text-[10px] font-mono text-brand-navy/50 rounded-l-sm select-none">
                            https://resenlegal.com/blog/
                          </span>
                          <input
                            type="text"
                            value={serpSlug}
                            onChange={(e) => setSerpSlug(e.target.value)}
                            className="w-full bg-white border border-brand-navy/15 p-2.5 text-xs font-mono font-medium text-brand-navy rounded-r-sm focus:ring-1 focus:ring-brand-gold focus:outline-none"
                          />
                        </div>
                      </div>

                      {serpSaveSuccess && (
                        <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm flex items-center gap-2 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                          <span>{serpSaveSuccess}</span>
                        </div>
                      )}

                      {serpSaveError && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm flex items-center gap-2 font-medium">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>{serpSaveError}</span>
                        </div>
                      )}
                    </div>

                    {/* Right Preview Column */}
                    <div className="md:col-span-6 space-y-4">
                      <div className="flex items-center justify-between bg-slate-100 p-2 rounded-sm border border-slate-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Device Simulator Mode</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setSerpDevice('desktop')}
                            className={cn(
                              "px-2.5 py-1 text-[9px] uppercase tracking-wider font-bold rounded-sm flex items-center gap-1 transition-colors cursor-pointer",
                              serpDevice === 'desktop' ? "bg-brand-navy text-white" : "text-slate-600 hover:bg-slate-200"
                            )}
                          >
                            <Monitor className="w-3 h-3" />
                            Desktop
                          </button>
                          <button
                            onClick={() => setSerpDevice('mobile')}
                            className={cn(
                              "px-2.5 py-1 text-[9px] uppercase tracking-wider font-bold rounded-sm flex items-center gap-1 transition-colors cursor-pointer",
                              serpDevice === 'mobile' ? "bg-brand-navy text-white" : "text-slate-600 hover:bg-slate-200"
                            )}
                          >
                            <Smartphone className="w-3 h-3" />
                            Mobile
                          </button>
                        </div>
                      </div>

                      {/* Google Result Preview Box */}
                      <div className={cn(
                        "bg-white p-5 rounded-md border border-slate-300 shadow-sm transition-all",
                        serpDevice === 'mobile' && "max-w-[340px] mx-auto shadow-md"
                      )}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 rounded-full bg-brand-navy flex items-center justify-center text-brand-gold text-[9px] font-bold shrink-0">
                            ⚖️
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-[#202124] leading-none truncate font-sans">
                              Resen Legal & Consultancy
                            </div>
                            <div className="text-[10px] text-[#4d5156] leading-tight truncate font-sans">
                              https://resenlegal.com › blog › {serpSlug || 'slug'}
                            </div>
                          </div>
                        </div>

                        <h4 className={cn(
                          "font-sans font-normal text-[#1a0dab] hover:underline cursor-pointer leading-snug mt-1",
                          serpDevice === 'desktop' ? "text-[18px]" : "text-[20px]"
                        )}>
                          {serpTitle.length > 60 ? `${serpTitle.substring(0, 58)}...` : (serpTitle || 'Article Title')}
                        </h4>

                        <p className={cn(
                          "font-sans text-[#4d5156] leading-normal mt-1.5",
                          serpDevice === 'desktop' ? "text-[13px]" : "text-[14px]"
                        )}>
                          {serpMetaDesc.length > 160 ? `${serpMetaDesc.substring(0, 157)}...` : (serpMetaDesc || 'Meta description preview snippet...')}
                        </p>
                      </div>

                      {/* Optimization Summary */}
                      <div className="bg-brand-offwhite p-4 rounded-sm border border-brand-navy/10 space-y-2">
                        <span className="text-[10px] uppercase tracking-wider font-black text-brand-navy">SEO Health Diagnostics</span>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="p-2 bg-white rounded border border-brand-navy/5">
                            <span className="text-[9px] font-bold text-slate-500 block">TITLE LENGTH</span>
                            <span className={cn("font-bold", serpTitle.length >= 40 && serpTitle.length <= 60 ? "text-green-600" : "text-amber-600")}>
                              {serpTitle.length} chars {serpTitle.length >= 40 && serpTitle.length <= 60 ? '✓' : '⚠️'}
                            </span>
                          </div>
                          <div className="p-2 bg-white rounded border border-brand-navy/5">
                            <span className="text-[9px] font-bold text-slate-500 block">META DESC LENGTH</span>
                            <span className={cn("font-bold", serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 ? "text-green-600" : "text-amber-600")}>
                              {serpMetaDesc.length} chars {serpMetaDesc.length >= 120 && serpMetaDesc.length <= 160 ? '✓' : '⚠️'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-brand-navy/10 bg-brand-navy/5 flex items-center justify-end gap-3">
                  <button
                    onClick={() => {
                      setIsSerpModalOpen(false);
                      setSerpSaveSuccess(null);
                      setSerpSaveError(null);
                    }}
                    className="px-5 py-2.5 text-xs font-bold text-brand-navy/60 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    Close
                  </button>

                  {serpSelectedPost && (
                    <button
                      onClick={saveSerpMetadataToPost}
                      disabled={serpIsSaving}
                      className="bg-brand-navy text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-brand-gold hover:text-brand-navy transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4 text-brand-gold" />
                      {serpIsSaving ? 'Saving to Article...' : 'Save Meta Tags to Selected Post'}
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <BlogForm 
          isOpen={isBlogFormOpen} 
          onClose={() => { 
            setIsBlogFormOpen(false); 
            setEditingBlogPost(null); 
          }} 
          initialData={editingBlogPost} 
        />

        {/* Backup Toast Notification */}
        <AnimatePresence>
          {backupToast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              role="status"
              aria-live="polite"
              className={cn(
                'fixed bottom-6 right-6 z-50 max-w-md px-5 py-4 rounded-sm shadow-2xl border flex items-start gap-3 text-xs leading-relaxed',
                backupToast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-brand-navy border-brand-gold/40 text-white'
              )}
            >
              {backupToast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
              )}
              <span className="flex-1">{backupToast.message}</span>
              <button
                type="button"
                onClick={() => setBackupToast(null)}
                aria-label="Close notification"
                className={cn(
                  'p-0.5 transition-colors cursor-pointer shrink-0',
                  backupToast.type === 'error'
                    ? 'text-red-500 hover:text-red-700'
                    : 'text-white/50 hover:text-white'
                )}
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
