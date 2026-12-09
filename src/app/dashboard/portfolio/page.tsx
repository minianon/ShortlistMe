"use client";

import { useEffect, useState, useCallback, useRef, Suspense, useDeferredValue } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
   PenTool,
   Loader2,
   Laptop,
   Smartphone,
   Plus,
   Trash2,
   ExternalLink,
   Eye,
   EyeOff,
   Image as ImageIcon,
   ImageOff,
   Upload,
   Check,
   MapPin,
   Mail,
   ChevronUp,
   ChevronDown,
   ChevronRight,
   Camera,
   User,
   Briefcase,
   Zap,
   Sparkles,
   GraduationCap,
   Package,
   Link2,
   Lock,
   Phone
} from "lucide-react";
import { CldUploadWidget } from 'next-cloudinary';


import PortfolioRenderer from "@/components/portfolio/PortfolioRenderer";
import {
   PortfolioData,
   VisibilityConfig,
   PRESET_THEMES,
   DEFAULT_VISIBILITY,
   getThemeStyles
} from "@/lib/portfolio-utils";
import PublicFooter from "@/components/PublicFooter";
import { SkillTagInput } from "@/components/portfolio/SkillTagInput";
import DashboardErrorBoundary from "@/components/DashboardErrorBoundary";

// ── Main Page Component ───────────────────────────────

import { useToast } from "@/components/ToastContext";

interface PreviewState {
   portfolio: { id: string; slug: string; isPublic: boolean } | null;
   latestVersion: { id: string; data: PortfolioData; createdAt: string } | null;
   isLive: boolean;
}

// ── Inspector UI Components ──────────────────────────

const InspectorSection = ({
   id,
   title,
   icon: Icon,
   isExpanded,
   onToggle,
   children,
   onVisibilityToggle,
   isVisible,
   badge,
   actions
}: any) => {
   return (
      <div className="border-b border-border">
         <div className="flex items-center justify-between gap-3 px-5 py-4">
            <button
               onClick={() => onToggle(id)}
               aria-expanded={isExpanded}
               className="flex-1 flex items-center gap-3 text-left min-w-0"
            >
               <Icon className="w-4 h-4 text-text-muted shrink-0" />
               <span className="text-sm font-semibold text-text">{title}</span>
               {badge && <span className="text-sm text-text-muted truncate">{badge}</span>}
            </button>
            <div className="flex items-center gap-1">
               {actions}
               {onVisibilityToggle && (
                  <button
                     onClick={() => onVisibilityToggle()}
                     className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-background-tertiary transition-colors"
                     title={isVisible ? "Shown on your page. Click to hide." : "Hidden from your page. Click to show."}
                     aria-label={isVisible ? `Hide ${title} on your page` : `Show ${title} on your page`}
                  >
                     {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
               )}
               <button onClick={() => onToggle(id)} aria-hidden tabIndex={-1} className="p-1.5 text-text-muted">
                  <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
               </button>
            </div>
         </div>
         {isExpanded && (
            <div className="px-5 pb-6 flex flex-col gap-5">
               {children}
            </div>
         )}
      </div>
   );
};



function PortfolioSkeleton() {
   return (
      <div className="max-w-5xl mx-auto pb-16">
         <div className="py-4 flex items-end justify-between gap-4">
            <div className="space-y-2">
               <div className="h-8 w-40 skeleton rounded" />
               <div className="h-4 w-72 skeleton rounded" />
            </div>
            <div className="h-9 w-24 skeleton rounded-lg" />
         </div>
         <div className="mt-4 h-[600px] w-full skeleton rounded-xl" />
      </div>
   );
}

function PortfolioManagementContent() {
   const searchParams = useSearchParams();
   const [state, setState] = useState<PreviewState | null>(null);
   const [draftData, setDraftData] = useState<PortfolioData | null>(null);
   const deferredDraftData = useDeferredValue(draftData);

   const isCloudinaryConfigured = !!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

   const [loading, setLoading] = useState(true);
   const [publishing, setPublishing] = useState(false);
   const [togglingPublic, setTogglingPublic] = useState(false);
   const [isEditing, setIsEditing] = useState(false);
   const [device, setDevice] = useState<"laptop" | "mobile">("laptop");

   // Check for edit query param
   useEffect(() => {
      const editMode = searchParams.get("edit");
      if (editMode === "true") {
         setIsEditing(true);
      }
   }, [searchParams]);

   // Inspector UI State
   const [expandedSections, setExpandedSections] = useState<string[]>(["identity"]);

   const toggleSection = (id: string) => {
      setExpandedSections(prev => 
         prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
      );
   };

   // Temporary Refs for Cloudinary Uploads (Prevents stale closures in onClose)
   const lastUploadedUrlRef = useRef<string | null>(null);
   const pendingProjectIdxRef = useRef<number | null>(null);

   const fetchPreview = useCallback(async () => {
      try {
         const res = await fetch("/api/portfolio/preview");
         const data = await res.json();
         if (!res.ok) throw new Error(data.error || "Failed to fetch preview");
         setState(data);
         if (data.latestVersion) {
            const d = data.latestVersion.data as PortfolioData;
            // Ensure default values exist
            if (!d.visibility) d.visibility = DEFAULT_VISIBILITY;
            if (!d.themeId) d.themeId = "emerald";
            if (!d.themeMode) d.themeMode = "light";
            setDraftData(JSON.parse(JSON.stringify(d)));
         }
      } catch (err: any) {
         console.error(err);
      } finally {
         setLoading(false);
      }
   }, []);

   useEffect(() => { fetchPreview(); }, [fetchPreview]);

   const { showToast } = useToast();

   const handleMakePublic = async () => {
      setTogglingPublic(true);
      try {
         const res = await fetch("/api/user/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ publicVisibility: true })
         });
         if (!res.ok) throw new Error("Failed to update visibility");
         await fetchPreview(); // Refresh the state to hide the banner
         showToast("Your page is visible again.", "success");
      } catch (err) {
         console.error(err);
         showToast("Couldn't change that. Try again.", "error");
      } finally {
         setTogglingPublic(false);
      }
   };

   const handlePublish = async () => {
      if (!draftData) return;
      setPublishing(true);
      try {
         const res = await fetch("/api/portfolio/publish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: draftData })
         });
         if (!res.ok) throw new Error("Publish failed");
         await fetchPreview();
         setIsEditing(false); // Close editor after success
         showToast("Published.", "success");
      } catch {
         showToast("Couldn't publish. Try again.", "error");
      } finally {
         setPublishing(false);
      }
   };

   const toggleVisibility = (key: keyof VisibilityConfig) => {
      if (!draftData) return;
      setDraftData({
         ...draftData,
         visibility: {
            ...(draftData.visibility || DEFAULT_VISIBILITY),
            [key]: !(draftData.visibility?.[key] ?? true)
         }
      });
   };

   const moveItem = (key: 'experience' | 'education' | 'projects', index: number, direction: 'up' | 'down') => {
      if (!draftData) return;
      const items = [...(draftData[key] || [])];
      const newIndex = direction === 'up' ? index - 1 : index + 1;

      if (newIndex < 0 || newIndex >= items.length) return;

      // Swap
      const temp = items[index];
      items[index] = items[newIndex];
      items[newIndex] = temp;

      setDraftData({ ...draftData, [key]: items });
   };

   if (loading) {
      return <PortfolioSkeleton />;
   }

   if (!draftData) return null;

   return (
      <div className={`${isEditing ? "max-w-[1600px]" : "max-w-5xl"} mx-auto pb-16`}>
         <div>

            {state?.portfolio && !state.portfolio.isPublic && (
               <div className="mb-4 p-4 bg-background border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                     <Lock className="w-4 h-4 mt-0.5 text-text-muted shrink-0" />
                     <div>
                        <p className="text-sm font-semibold text-text">Your page is hidden</p>
                        <p className="text-sm text-text-secondary">People who open your link see a note that it&apos;s private.</p>
                     </div>
                  </div>
                  <button
                     onClick={handleMakePublic}
                     disabled={togglingPublic}
                     className="px-4 h-9 inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
                  >
                     {togglingPublic && <Loader2 className="w-4 h-4 animate-spin" />}
                     Show my page
                  </button>
               </div>
            )}

            <div className="py-4 mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
               <div>
                  <h1 className="font-display text-3xl font-extrabold text-text">Your page</h1>
                  <p className="mt-1 text-text-secondary">
                     {isEditing
                        ? "Changes show in the preview. They go on your page when you press Publish."
                        : "This is how your page looks right now."}
                  </p>
               </div>

               <div className="flex items-center gap-2">
                  {!isEditing && state?.portfolio && (
                     <Link
                        href={`/${state.portfolio.slug}`}
                        target="_blank"
                        className="px-4 h-9 inline-flex items-center gap-1.5 rounded-lg border border-border text-sm font-semibold text-text hover:bg-background-tertiary transition-colors"
                     >
                        View page <ExternalLink className="w-3.5 h-3.5" />
                     </Link>
                  )}

                  <button
                     id="tour-edit-design"
                     onClick={() => setIsEditing(!isEditing)}
                     className={`px-4 h-9 inline-flex items-center gap-2 rounded-lg text-sm font-semibold transition-colors ${isEditing ? "border border-border text-text hover:bg-background-tertiary" : "bg-primary hover:bg-primary-dark text-white"}`}
                  >
                     {isEditing ? "Close editor" : <><PenTool className="w-4 h-4" /> Edit</>}
                  </button>

                  {isEditing && (
                     <button
                        onClick={handlePublish}
                        disabled={publishing}
                        className="px-4 h-9 inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                     >
                        {publishing && <Loader2 className="w-4 h-4 animate-spin" />}
                        Publish
                     </button>
                  )}
               </div>
            </div>

            {/* ── Main View Container ── */}

            <DashboardErrorBoundary>
               <div className="flex flex-col xl:flex-row gap-6 items-start">

               {/* LEFT: EDITOR (Only in Edit Mode) */}
               {isEditing && (
                  <div id="tour-editor-sidebar" className="w-full xl:w-[400px] flex-shrink-0 border border-border bg-background rounded-xl flex flex-col xl:sticky xl:top-20 xl:h-[calc(100dvh-6rem)] overflow-hidden">
                     <div className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar">
                        <div className="flex-1 flex flex-col pb-8">

                        <InspectorSection
                           id="themes"
                           title="Theme"
                           icon={Sparkles}
                           isExpanded={expandedSections.includes("themes")}
                           onToggle={toggleSection}
                           badge={draftData.themeId === "custom" ? "Custom" : PRESET_THEMES.find(t => t.id === draftData.themeId)?.name}
                        >
                           <div className="grid grid-cols-2 gap-3">
                              {PRESET_THEMES.map(t => (
                                 <button
                                    key={t.id}
                                    onClick={() => setDraftData({ ...draftData, themeId: t.id, themeMode: t.mode })}
                                    className={`group relative flex items-center gap-3 p-2 rounded-lg transition-all border-2 ${draftData.themeId === t.id ? 'bg-background-secondary/10' : 'border-transparent bg-background hover:bg-background-tertiary'}`}
                                    style={{
                                       borderColor: draftData.themeId === t.id ? t.hex : 'transparent',
                                                                           }}
                                 >

                                    <div className={`w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br ${t.gradient} overflow-hidden flex items-center justify-center transition-transform`}>
                                       {draftData.themeId === t.id && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                                    </div>
                                    <span
                                       className="text-sm text-left text-text"
                                       
                                    >
                                       {t.name}{t.mode === "dark" && <span className="block text-text-muted font-normal">Dark</span>}
                                    </span>
                                 </button>
                              ))}

                              {/* Custom Theme Button */}
                              <button
                                 onClick={() => {
                                    if (!draftData) return;
                                    const currentStyles = getThemeStyles(draftData);
                                    setDraftData({
                                       ...draftData,
                                       themeId: "custom",
                                       customColor: currentStyles.primaryHex,
                                       customBg: currentStyles.surface,
                                       customText: currentStyles.text,
                                       customCard: currentStyles.surfaceSecondary,
                                       customAccentText: currentStyles.accentText
                                    });
                                 }}
                                 className={`group relative flex items-center gap-3 p-2 rounded-lg transition-all border-2 ${draftData.themeId === "custom" ? 'bg-background-secondary/10' : 'border-transparent bg-background hover:bg-background-tertiary'}`}
                                 style={{
                                    borderColor: draftData.themeId === "custom" ? (draftData.customColor || '#10b981') : 'transparent',
                                                                     }}
                              >
                                 <div className="w-10 h-10 shrink-0 rounded-xl bg-background border border-dashed border-border flex items-center justify-center group-hover:bg-background-secondary transition-colors">
                                    {draftData.themeId === "custom" ? (
                                       <div className="w-5 h-5 rounded-full border border-border" style={{ backgroundColor: draftData.customColor || '#10b981' }} />
                                    ) : (
                                       <Plus className="w-4 h-4 text-text-muted" />
                                     )}
                                 </div>
                                 <span
                                    className="text-sm text-left text-text"
                                    
                                 >
                                    Custom
                                 </span>
                              </button>
                           </div>

                           {draftData.themeId === "custom" && (
                              <div className="mt-2 flex flex-col gap-3">
                                 <label className="text-xs font-semibold text-text-muted ml-1">Your colours</label>
                                 <div className="grid grid-cols-1 gap-2">
                                    {[
                                       { label: 'Accent', key: 'customColor', default: '#10b981' },
                                       { label: 'Text on accent', key: 'customAccentText', default: '#ffffff' },
                                       { label: 'Background', key: 'customBg', default: '#ffffff' },
                                       { label: 'Text', key: 'customText', default: '#0f172a' }
                                    ].map((item) => (
                                       <div key={item.key} className="flex items-center justify-between p-2.5 bg-background/40 border border-border/50 rounded-xl hover:border-border transition-colors">
                                          <span className="text-xs font-bold text-text-secondary">{item.label}</span>
                                          <div className="flex items-center gap-3">
                                             <input
                                                type="text"
                                                value={(draftData as any)[item.key] || item.default}
                                                onChange={(e) => setDraftData({ ...draftData, [item.key]: e.target.value, themeId: "custom" })}
                                                className="w-16 bg-transparent text-xs font-semibold outline-none text-right text-text/70"
                                             />
                                             <input
                                                type="color"
                                                value={(draftData as any)[item.key] || item.default}
                                                onChange={(e) => setDraftData({ ...draftData, [item.key]: e.target.value, themeId: "custom" })}
                                                className="w-7 h-7 rounded-lg overflow-hidden cursor-pointer border-none bg-border p-0"
                                             />
                                          </div>
                                       </div>
                                    ))}
                                 </div>
                              </div>
                           )}
                        </InspectorSection>

                        {/* Photo & Identity Section */}
                        <InspectorSection
                           id="identity"
                           title="About you"
                           icon={User}
                           isExpanded={expandedSections.includes("identity")}
                           onToggle={toggleSection}
                        >
                           <div className="flex flex-col gap-8">
                              {/* Modern Profile Photo Upload */}
                              <div className="flex flex-col items-center gap-6">
                                 <div className="relative group/profile shrink-0">
                                    {isCloudinaryConfigured ? (
                                       <CldUploadWidget
                                          uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "shortlistme_v1"}
                                          onSuccess={(result: any) => {
                                             const url = result.info?.derived?.[0]?.secure_url || result.info?.secure_url;
                                             if (url) lastUploadedUrlRef.current = url;
                                          }}
                                          onClose={() => {
                                             if (lastUploadedUrlRef.current) {
                                                setDraftData(prev => prev ? { ...prev, photoUrl: lastUploadedUrlRef.current! } : null);
                                                lastUploadedUrlRef.current = null;
                                             }
                                          }}
                                       >
                                          {({ open }) => (
                                             <div 
                                                onClick={() => open?.()}
                                                className="w-48 h-32 rounded-lg bg-background-tertiary/30 overflow-hidden border border-border/50 transition-all hover:border-primary/50 flex items-center justify-center cursor-pointer hover:bg-background-tertiary/50 group"
                                             >
                                                {draftData.photoUrl ? (
                                                   <img src={draftData.photoUrl} className="w-full h-full object-cover transition-transform" alt="Profile" />
                                                ) : (
                                                   <div className="flex flex-col items-center gap-2 text-text-muted/40 group-hover:text-primary/50 transition-colors">
                                                      <ImageIcon className="w-8 h-8" />
                                                      <span className="text-xs font-semibold">Add a photo</span>
                                                   </div>
                                                )}
                                                <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-primary rounded-xl flex items-center justify-center border-2 border-background transition-transform">
                                                   <Camera className="w-3.5 h-3.5 text-white" />
                                                </div>
                                             </div>
                                          )}
                                       </CldUploadWidget>
                                    ) : (
                                       <div className="w-48 h-32 rounded-lg bg-background-tertiary/30 overflow-hidden border border-border/50 flex items-center justify-center">
                                          {draftData.photoUrl ? (
                                             <img src={draftData.photoUrl} className="w-full h-full object-cover" alt="Profile" />
                                          ) : (
                                             <ImageIcon className="w-8 h-8 text-text-muted/40" />
                                          )}
                                       </div>
                                    )}
                                 </div>

                                 <div className="flex flex-col items-center gap-3 w-full max-w-[200px]">
                                    {draftData.photoUrl ? (
                                       <div className="flex items-center gap-2 w-full">
                                          {isCloudinaryConfigured ? (
                                             <CldUploadWidget
                                                uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "shortlistme_v1"}
                                                onSuccess={(result: any) => {
                                                   const url = result.info?.derived?.[0]?.secure_url || result.info?.secure_url;
                                                   if (url) lastUploadedUrlRef.current = url;
                                                }}
                                                onClose={() => {
                                                   if (lastUploadedUrlRef.current) {
                                                      setDraftData(prev => prev ? { ...prev, photoUrl: lastUploadedUrlRef.current! } : null);
                                                      lastUploadedUrlRef.current = null;
                                                   }
                                                }}
                                             >
                                                {({ open }) => (
                                                   <button
                                                      onClick={() => open?.()}
                                                      className="flex-1 py-2 px-3 bg-background border border-border hover:border-primary/50 hover:bg-primary/5 rounded-xl text-xs font-semibold text-text transition-all flex items-center justify-center gap-2"
                                                   >
                                                      <PenTool className="w-3 h-3" /> Change
                                                   </button>
                                                )}
                                             </CldUploadWidget>
                                          ) : null}
                                          <button
                                             onClick={() => setDraftData({ ...draftData, photoUrl: null })}
                                             className="py-2 px-3 bg-red-500/5 border border-red-500/10 hover:border-red-500/30 hover:bg-red-500/10 rounded-xl text-xs font-semibold text-red-500 transition-all flex items-center justify-center gap-2"
                                          >
                                             <Trash2 className="w-3 h-3" />
                                          </button>
                                       </div>
                                    ) : (
                                       isCloudinaryConfigured ? (
                                          <CldUploadWidget
                                             uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "shortlistme_v1"}
                                             onSuccess={(result: any) => {
                                                const url = result.info?.derived?.[0]?.secure_url || result.info?.secure_url;
                                                if (url) lastUploadedUrlRef.current = url;
                                             }}
                                             onClose={() => {
                                                if (lastUploadedUrlRef.current) {
                                                   setDraftData(prev => prev ? { ...prev, photoUrl: lastUploadedUrlRef.current! } : null);
                                                   lastUploadedUrlRef.current = null;
                                                }
                                             }}
                                          >
                                             {({ open }) => (
                                                <button
                                                   onClick={() => open?.()}
                                                   className="w-full py-3 bg-primary hover:bg-primary-dark rounded-lg text-xs font-semibold text-white transition-all flex items-center justify-center gap-2"
                                                >
                                                   <Upload className="w-3.5 h-3.5" /> Upload photo
                                                </button>
                                             )}
                                          </CldUploadWidget>
                                       ) : (
                                          <div className="text-xs font-semibold text-red-500 bg-red-500/5 border border-red-500/10 p-2 rounded-xl">Photo uploads aren&apos;t set up</div>
                                       )
                                    )}
                                    <p className="text-xs text-center text-text-muted font-medium leading-tight">A clear photo of your face works best.</p>
                                 </div>
                              </div>

                              <div className="flex flex-col gap-6">
                                 <div className="group/field">
                                    <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">Name</label>
                                    <input
                                       value={draftData.name}
                                       onChange={(e) => setDraftData({ ...draftData, name: e.target.value })}
                                       className="w-full bg-background border border-border px-3 py-2.5 rounded-lg text-sm focus:border-primary/50 outline-none transition-all"
                                    />
                                 </div>
                                 <div className="group/field">
                                    <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">Title</label>
                                    <input
                                       value={draftData.title}
                                       onChange={(e) => setDraftData({ ...draftData, title: e.target.value })}
                                       className="w-full bg-background border border-border px-3 py-2.5 rounded-lg text-sm focus:border-primary/50 outline-none transition-all"
                                       placeholder="e.g. Senior Software Engineer"
                                    />
                                 </div>
                                 <div className="group/field">
                                    <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">About</label>
                                    <textarea
                                       value={draftData.bio}
                                       onChange={(e) => setDraftData({ ...draftData, bio: e.target.value })}
                                       rows={4}
                                       className="w-full bg-background border border-border px-3 py-2.5 rounded-lg text-sm focus:border-primary/50 outline-none transition-all resize-none leading-relaxed"
                                       placeholder="A few lines about you and your work"
                                    />
                                 </div>
                                 
                                 <div className="grid grid-cols-2 gap-3">
                                    <div className="group/field">
                                       <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">Location</label>
                                       <div className="relative">
                                          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted transition-colors" />
                                          <input
                                             value={draftData.location || ""}
                                             onChange={(e) => setDraftData({ ...draftData, location: e.target.value })}
                                             className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:border-primary/50 transition-all"
                                          />
                                       </div>
                                    </div>
                                    <div className="group/field">
                                       <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">Email</label>
                                       <div className="relative">
                                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted transition-colors" />
                                          <input
                                             value={draftData.email || ""}
                                             onChange={(e) => setDraftData({ ...draftData, email: e.target.value })}
                                             className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:border-primary/50 transition-all"
                                          />
                                       </div>
                                    </div>
                                 </div>

                                 <div className="group/field">
                                    <label className="text-xs font-semibold text-text-muted ml-1 mb-1.5 block transition-colors">Phone</label>
                                    <div className="relative">
                                       <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted transition-colors" />
                                       <input
                                          value={draftData.phone || ""}
                                          onChange={(e) => setDraftData({ ...draftData, phone: e.target.value })}
                                          className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:border-primary/50 transition-all"
                                          placeholder="+1 (555) 000-0000"
                                       />
                                    </div>
                                 </div>

                                 <div className="p-4 bg-background-tertiary/20 rounded-lg border border-border/40 flex flex-col gap-4">
                                    <label className="text-xs font-semibold text-text-muted text-center border-b border-border/20 pb-2">Links</label>
                                    <div className="flex flex-col gap-3">
                                       <div className="relative group/field">
                                          <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted/50 transition-colors" />
                                          <input
                                             value={draftData.linkedin || ""}
                                             onChange={(e) => setDraftData({ ...draftData, linkedin: e.target.value })}
                                             className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:bg-background focus:border-primary/50 transition-all"
                                             placeholder="LinkedIn URL"
                                          />
                                       </div>
                                       <div className="relative group/field">
                                          <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted/50 transition-colors" />
                                          <input
                                             value={draftData.github || ""}
                                             onChange={(e) => setDraftData({ ...draftData, github: e.target.value })}
                                             className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:bg-background focus:border-primary/50 transition-all"
                                             placeholder="GitHub URL"
                                          />
                                       </div>
                                       <div className="relative group/field">
                                          <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted/50 transition-colors" />
                                          <input
                                             value={draftData.twitter || ""}
                                             onChange={(e) => setDraftData({ ...draftData, twitter: e.target.value })}
                                             className="w-full bg-background border border-border py-2.5 pl-10 pr-3 rounded-lg text-sm outline-none focus:bg-background focus:border-primary/50 transition-all"
                                             placeholder="X URL"
                                          />
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </InspectorSection>

                        {/* Experience Section */}
                        <InspectorSection
                           id="experience"
                           title="Experience"
                           icon={Briefcase}
                           isExpanded={expandedSections.includes("experience")}
                           onToggle={toggleSection}
                           visibilityControlled
                           isVisible={draftData.visibility?.experience}
                           onVisibilityToggle={() => toggleVisibility('experience')}
                           badge={`${(draftData.experience || []).length}`}
                        >
                           <div className="flex flex-col gap-4">
                              <button
                                 onClick={() => {
                                    const next = [...(draftData.experience || [])];
                                    next.unshift({ title: "", company: "", period: "", description: "" });
                                    setDraftData({ ...draftData, experience: next, visibility: { ...(draftData.visibility || DEFAULT_VISIBILITY), experience: true } });
                                 }}
                                 className="w-full py-3 border border-dashed border-primary/30 rounded-lg text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 transition-all flex items-center justify-center gap-2 mb-2"
                              >
                                 <Plus className="w-3.5 h-3.5" /> Add a job
                              </button>

                              <div className="space-y-4">
                                 {(draftData.experience || []).map((exp, idx) => (
                                    <div key={idx} className="group/item relative p-4 bg-background/50 border border-border/60 rounded-lg flex flex-col gap-3 hover:border-primary/30 transition-all">
                                       <div className="flex items-start justify-between gap-3">
                                          <input
                                             className="flex-1 bg-transparent text-sm font-semibold outline-none text-text"
                                             value={exp.title}
                                             onChange={(e) => {
                                                const next = [...(draftData.experience || [])];
                                                next[idx].title = e.target.value;
                                                setDraftData({ ...draftData, experience: next });
                                             }}
                                             placeholder="Job title"
                                          />
                                          <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                             <div className="flex items-center bg-background border border-border rounded-lg p-0.5">
                                                <button
                                                   disabled={idx === 0}
                                                   onClick={() => moveItem('experience', idx, 'up')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronUp className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                   disabled={idx === (draftData.experience || []).length - 1}
                                                   onClick={() => moveItem('experience', idx, 'down')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronDown className="w-3.5 h-3.5" />
                                                </button>
                                             </div>
                                             <button
                                                onClick={() => {
                                                   const next = (draftData.experience || []).filter((_, i) => i !== idx);
                                                   setDraftData({ ...draftData, experience: next });
                                                }}
                                                className="p-1.5 text-text-muted hover:text-red-500 bg-red-500/5 border border-red-500/10 rounded-lg transition-colors"
                                             >
                                                <Trash2 className="w-3.5 h-3.5" />
                                             </button>
                                          </div>
                                       </div>
                                       
                                       <div className="grid grid-cols-2 gap-2">
                                          <div className="relative">
                                             <input
                                                className="w-full bg-background-tertiary/20 border border-border/40 py-1.5 px-3 rounded-lg text-xs text-primary font-semibold outline-none focus:border-primary/50 transition-colors"
                                                value={exp.company}
                                                onChange={(e) => {
                                                   const next = [...(draftData.experience || [])];
                                                   next[idx].company = e.target.value;
                                                   setDraftData({ ...draftData, experience: next });
                                                }}
                                                placeholder="Company"
                                             />
                                          </div>
                                          <div className="relative">
                                             <input
                                                className="w-full bg-background-tertiary/20 border border-border/40 py-1.5 px-3 rounded-lg text-xs text-text-muted font-bold outline-none focus:border-primary/50 transition-colors text-right"
                                                value={exp.period}
                                                onChange={(e) => {
                                                   const next = [...(draftData.experience || [])];
                                                   next[idx].period = e.target.value;
                                                   setDraftData({ ...draftData, experience: next });
                                                }}
                                                placeholder="Period"
                                             />
                                          </div>
                                       </div>

                                       <textarea
                                          className="bg-transparent text-xs text-text-secondary w-full resize-none outline-none leading-relaxed border-t border-border/20 pt-2 transition-colors focus:text-text"
                                          rows={3}
                                          value={exp.description}
                                          onChange={(e) => {
                                             const next = [...(draftData.experience || [])];
                                             next[idx].description = e.target.value;
                                             setDraftData({ ...draftData, experience: next });
                                          }}
                                          placeholder="What you did there"
                                       />
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </InspectorSection>


                        {/* Education Section */}
                        <InspectorSection
                           id="education"
                           title="Education"
                           icon={GraduationCap}
                           isExpanded={expandedSections.includes("education")}
                           onToggle={toggleSection}
                           visibilityControlled
                           isVisible={draftData.visibility?.education}
                           onVisibilityToggle={() => toggleVisibility('education')}
                           badge={`${(draftData.education || []).length}`}
                        >
                           <div className="flex flex-col gap-4">
                              <button
                                 onClick={() => {
                                    const next = [...(draftData.education || [])];
                                    next.unshift({ degree: "", institution: "", period: "", detail: "" });
                                    setDraftData({ ...draftData, education: next, visibility: { ...(draftData.visibility || DEFAULT_VISIBILITY), education: true } });
                                 }}
                                 className="w-full py-3 border border-dashed border-primary/30 rounded-lg text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 transition-all flex items-center justify-center gap-2 mb-2"
                              >
                                 <Plus className="w-3.5 h-3.5" /> Add education
                              </button>

                              <div className="space-y-4">
                                 {(draftData.education || []).map((edu, idx) => (
                                    <div key={idx} className="group/item relative p-4 bg-background/50 border border-border/60 rounded-lg flex flex-col gap-3 hover:border-primary/30 transition-all">
                                       <div className="flex items-start justify-between gap-3">
                                          <input
                                             className="flex-1 bg-transparent text-sm font-semibold outline-none text-text"
                                             value={edu.degree}
                                             onChange={(e) => {
                                                const next = [...(draftData.education || [])];
                                                next[idx].degree = e.target.value;
                                                setDraftData({ ...draftData, education: next });
                                             }}
                                             placeholder="Degree / Certificate"
                                          />
                                          <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                             <div className="flex items-center bg-background border border-border rounded-lg p-0.5">
                                                <button
                                                   disabled={idx === 0}
                                                   onClick={() => moveItem('education', idx, 'up')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronUp className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                   disabled={idx === (draftData.education || []).length - 1}
                                                   onClick={() => moveItem('education', idx, 'down')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronDown className="w-3.5 h-3.5" />
                                                </button>
                                             </div>
                                             <button
                                                onClick={() => {
                                                   const next = (draftData.education || []).filter((_, i) => i !== idx);
                                                   setDraftData({ ...draftData, education: next });
                                                }}
                                                className="p-1.5 text-text-muted hover:text-red-500 bg-red-500/5 border border-red-500/10 rounded-lg transition-colors"
                                             >
                                                <Trash2 className="w-3.5 h-3.5" />
                                             </button>
                                          </div>
                                       </div>

                                       <div className="grid grid-cols-2 gap-2">
                                          <input
                                             className="w-full bg-background-tertiary/20 border border-border/40 py-1.5 px-3 rounded-lg text-xs text-primary font-semibold outline-none focus:border-primary/50 transition-colors"
                                             value={edu.institution}
                                             onChange={(e) => {
                                                const next = [...(draftData.education || [])];
                                                next[idx].institution = e.target.value;
                                                setDraftData({ ...draftData, education: next });
                                             }}
                                             placeholder="Institution"
                                          />
                                          <input
                                             className="w-full bg-background-tertiary/20 border border-border/40 py-1.5 px-3 rounded-lg text-xs text-text-muted font-bold outline-none focus:border-primary/50 transition-colors text-right"
                                             value={edu.period}
                                             onChange={(e) => {
                                                const next = [...(draftData.education || [])];
                                                next[idx].period = e.target.value;
                                                setDraftData({ ...draftData, education: next });
                                             }}
                                             placeholder="Period"
                                          />
                                       </div>

                                       <textarea
                                          className="bg-transparent text-xs text-text-secondary w-full resize-none outline-none leading-relaxed border-t border-border/20 pt-2 transition-colors focus:text-text"
                                          rows={2}
                                          value={edu.detail || ""}
                                          onChange={(e) => {
                                             const next = [...(draftData.education || [])];
                                             next[idx].detail = e.target.value;
                                             setDraftData({ ...draftData, education: next });
                                          }}
                                          placeholder="Anything worth adding"
                                       />
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </InspectorSection>


                        {/* Projects Section */}
                        <InspectorSection
                           id="projects"
                           title="Projects"
                           icon={Package}
                           isExpanded={expandedSections.includes("projects")}
                           onToggle={toggleSection}
                           visibilityControlled
                           isVisible={draftData.visibility?.projects}
                           onVisibilityToggle={() => toggleVisibility('projects')}
                           badge={`${(draftData.projects || []).length}`}
                        >
                           <div className="flex flex-col gap-6">
                              <button
                                 onClick={() => {
                                    const next = [...(draftData.projects || [])];
                                    next.unshift({ title: "", description: "", tags: [], imageUrl: undefined });
                                    setDraftData({ ...draftData, projects: next, visibility: { ...(draftData.visibility || DEFAULT_VISIBILITY), projects: true } });
                                 }}
                                 className="w-full py-3 border border-dashed border-primary/30 rounded-lg text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 transition-all flex items-center justify-center gap-2 mb-2"
                              >
                                 <Plus className="w-3.5 h-3.5" /> Add a project
                              </button>

                              <div className="space-y-8">
                                 {(draftData.projects || []).map((proj, idx) => (
                                    <div key={idx} className="group/item relative p-5 bg-background/50 border border-border/60 rounded-lg flex flex-col gap-4 hover:border-primary/30 transition-all">
                                       <div className="flex items-start justify-between gap-3">
                                          <input
                                             className="flex-1 bg-transparent font-semibold text-sm outline-none text-text"
                                             value={proj.title}
                                             onChange={(e) => {
                                                const next = [...(draftData.projects || [])];
                                                next[idx].title = e.target.value;
                                                setDraftData({ ...draftData, projects: next });
                                             }}
                                             placeholder="Project name"
                                          />
                                          <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                             <div className="flex items-center bg-background border border-border rounded-lg p-0.5">
                                                <button
                                                   disabled={idx === 0}
                                                   onClick={() => moveItem('projects', idx, 'up')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronUp className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                   disabled={idx === (draftData.projects || []).length - 1}
                                                   onClick={() => moveItem('projects', idx, 'down')}
                                                   className="p-1 text-text-muted hover:text-primary disabled:opacity-20 transition-all"
                                                >
                                                   <ChevronDown className="w-3.5 h-3.5" />
                                                </button>
                                             </div>
                                             <button
                                                onClick={() => {
                                                   const next = (draftData.projects || []).filter((_, i) => i !== idx);
                                                   setDraftData({ ...draftData, projects: next });
                                                }}
                                                className="p-1.5 text-text-muted hover:text-red-500 bg-red-500/5 border border-red-500/10 rounded-lg transition-colors"
                                             >
                                                <Trash2 className="w-3.5 h-3.5" />
                                             </button>
                                          </div>
                                       </div>

                                       {/* Image Preview / Upload */}
                                       <div className="flex flex-col gap-3">
                                          <div className="relative group/img aspect-video bg-background-tertiary/30 rounded-lg overflow-hidden border border-border/40 transition-all hover:border-primary/40 cursor-pointer group">
                                             {isCloudinaryConfigured ? (
                                                <CldUploadWidget 
                                                   uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "shortlistme_v1"}
                                                   onSuccess={(result: any) => {
                                                      const url = (result.info as any)?.secure_url || (result.info as any)?.url;
                                                      if (url) {
                                                         lastUploadedUrlRef.current = url;
                                                         pendingProjectIdxRef.current = idx;
                                                      }
                                                   }}
                                                   onClose={() => {
                                                      if (lastUploadedUrlRef.current && pendingProjectIdxRef.current !== null) {
                                                         const targetIdx = pendingProjectIdxRef.current;
                                                         const targetUrl = lastUploadedUrlRef.current;
                                                         setDraftData(prev => {
                                                            if (!prev) return null;
                                                            const nextProjects = [...(prev.projects || [])];
                                                            if (nextProjects[targetIdx]) {
                                                               nextProjects[targetIdx] = { ...nextProjects[targetIdx], imageUrl: targetUrl };
                                                            }
                                                            return { ...prev, projects: nextProjects };
                                                         });
                                                         lastUploadedUrlRef.current = null;
                                                         pendingProjectIdxRef.current = null;
                                                      }
                                                   }}
                                                >
                                                   {({ open }) => (
                                                      <div onClick={() => open?.()} className="w-full h-full flex flex-col items-center justify-center relative">
                                                         {proj.imageUrl ? (
                                                            <img src={proj.imageUrl} className="w-full h-full object-cover transition-transform" alt="Project" />
                                                         ) : (
                                                            <div className="flex flex-col items-center gap-2 text-text-muted/40 group-hover:text-primary/50 transition-colors">
                                                               <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center group-hover:border-primary/50 transition-all">
                                                                  <Upload className="w-5 h-5" />
                                                               </div>
                                                               <span className="text-xs font-semibold">Add an image</span>
                                                            </div>
                                                         )}
                                                      </div>
                                                   )}
                                                </CldUploadWidget>
                                             ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                   {proj.imageUrl ? (
                                                      <img src={proj.imageUrl} className="w-full h-full object-cover" alt="Project" />
                                                   ) : (
                                                      <ImageOff className="w-6 h-6 opacity-20" />
                                                   )}
                                                </div>
                                             )}
                                          </div>

                                          {/* Static Actions Below Image */}
                                          {proj.imageUrl && (
                                             <div className="flex items-center gap-2">
                                                {isCloudinaryConfigured ? (
                                                   <CldUploadWidget 
                                                      uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "shortlistme_v1"}
                                                      onSuccess={(result: any) => {
                                                         const url = (result.info as any)?.secure_url || (result.info as any)?.url;
                                                         if (url) {
                                                            lastUploadedUrlRef.current = url;
                                                            pendingProjectIdxRef.current = idx;
                                                         }
                                                      }}
                                                      onClose={() => {
                                                         if (lastUploadedUrlRef.current && pendingProjectIdxRef.current !== null) {
                                                            const targetIdx = pendingProjectIdxRef.current;
                                                            const targetUrl = lastUploadedUrlRef.current;
                                                            setDraftData(prev => {
                                                               if (!prev) return null;
                                                               const nextProjects = [...(prev.projects || [])];
                                                               if (nextProjects[targetIdx]) {
                                                                  nextProjects[targetIdx] = { ...nextProjects[targetIdx], imageUrl: targetUrl };
                                                               }
                                                               return { ...prev, projects: nextProjects };
                                                            });
                                                            lastUploadedUrlRef.current = null;
                                                            pendingProjectIdxRef.current = null;
                                                         }
                                                      }}
                                                   >
                                                      {({ open }) => (
                                                         <button 
                                                            onClick={() => open?.()} 
                                                            className="flex-1 py-2 px-3 bg-background border border-border hover:border-primary/50 hover:bg-primary/5 rounded-xl text-xs font-semibold text-text transition-all flex items-center justify-center gap-2"
                                                         >
                                                            <PenTool className="w-3 h-3" /> Change image
                                                         </button>
                                                      )}
                                                   </CldUploadWidget>
                                                ) : null}
                                                <button 
                                                   onClick={() => {
                                                      const next = [...(draftData.projects || [])];
                                                      next[idx] = { ...next[idx], imageUrl: undefined };
                                                      setDraftData({ ...draftData, projects: next });
                                                   }}
                                                   className="py-2 px-3 bg-red-500/5 border border-red-500/10 hover:border-red-500/30 hover:bg-red-500/10 rounded-xl text-xs font-semibold text-red-500 transition-all flex items-center justify-center gap-2"
                                                >
                                                   <Trash2 className="w-3 h-3" /> Remove
                                                </button>
                                             </div>
                                          )}
                                       </div>

                                       <div className="flex flex-col gap-4">
                                          <div className="group/field">
                                             <label className="text-xs font-semibold text-text-muted ml-1 mb-1 block">Link</label>
                                             <div className="relative">
                                                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted/50" />
                                                <input
                                                   className="w-full bg-background-tertiary/20 border border-border/40 py-2.5 pl-9 pr-3 rounded-xl text-sm outline-none focus:border-primary/50 transition-colors"
                                                   value={proj.link || ""}
                                                   onChange={(e) => {
                                                      const next = [...(draftData.projects || [])];
                                                      next[idx].link = e.target.value;
                                                      setDraftData({ ...draftData, projects: next });
                                                   }}
                                                   placeholder="e.g. github.com/username/project"
                                                />
                                             </div>
                                          </div>

                                          <div className="group/field">
                                             <label className="text-xs font-semibold text-text-muted ml-1 mb-1 block">Tools used</label>
                                             <SkillTagInput
                                                className="bg-background-tertiary/20 border border-border/40 rounded-xl px-2 py-1"
                                                skills={proj.tags || []}
                                                onChange={(newTags) => {
                                                   const next = [...(draftData.projects || [])];
                                                   next[idx].tags = newTags;
                                                   setDraftData({ ...draftData, projects: next });
                                                }}
                                                placeholder="Add a tool"
                                             />
                                          </div>

                                          <div className="group/field">
                                             <label className="text-xs font-semibold text-text-muted ml-1 mb-1 block">Description</label>
                                             <textarea
                                                className="w-full bg-background-tertiary/20 border border-border/40 p-3 rounded-xl text-xs text-text-secondary resize-none outline-none leading-relaxed focus:border-primary/50 transition-colors"
                                                rows={3}
                                                value={proj.description}
                                                onChange={(e) => {
                                                   const next = [...(draftData.projects || [])];
                                                   next[idx].description = e.target.value;
                                                   setDraftData({ ...draftData, projects: next });
                                                }}
                                                placeholder="What it does and what you did"
                                             />
                                          </div>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </InspectorSection>


                        {/* Skills Section */}
                        <InspectorSection
                           id="skills"
                           title="Skills"
                           icon={Zap}
                           isExpanded={expandedSections.includes("skills")}
                           onToggle={toggleSection}
                           visibilityControlled
                           isVisible={draftData.visibility?.skills}
                           onVisibilityToggle={() => toggleVisibility('skills')}
                           badge={`${(draftData.skills || []).length}`}
                        >
                           <div className="flex flex-col gap-4">
                              <SkillTagInput
                                 className="bg-background-tertiary/20 border border-border/40 rounded-lg p-4 min-h-[120px]"
                                 skills={draftData.skills || []}
                                 onChange={(skills) => setDraftData({ ...draftData, skills })}
                                 placeholder="Add a skill"
                              />
                              <p className="text-xs text-text-muted font-medium px-2">Press Enter or type a comma after each one.</p>
                           </div>
                        </InspectorSection>


                        </div>
                     </div>
                  </div>
               )}

               {/* RIGHT: PREVIEW (Always visible) */}
               <div className="flex-1 w-full min-w-0 bg-background-secondary border border-border rounded-xl flex flex-col xl:sticky xl:top-20 xl:h-[calc(100dvh-6rem)] overflow-y-auto custom-scrollbar">

                  <div className="sticky top-0 z-20 flex justify-center py-3 bg-background-secondary">
                     <div className="flex items-center bg-background border border-border p-0.5 rounded-lg" role="group" aria-label="Preview size">
                        {([["laptop", Laptop, "Desktop"], ["mobile", Smartphone, "Phone"]] as const).map(([d, DIcon, label]) => (
                           <button
                              key={d}
                              onClick={() => setDevice(d)}
                              aria-pressed={device === d}
                              className={`px-3 h-8 rounded-md inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${device === d ? "bg-background-tertiary text-text" : "text-text-muted hover:text-text"}`}
                           >
                              <DIcon className="w-4 h-4" /> {label}
                           </button>
                        ))}
                     </div>
                  </div>

               {/* The Actual Display Plane */}

                  <div id="tour-preview-frame" className="flex-1 flex justify-center items-start px-4 pb-6">

                     {device === "laptop" ? (() => {
                        const styles = getThemeStyles(deferredDraftData || draftData);
                        return (
                           <div
                              className="w-full rounded-lg border overflow-hidden flex flex-col"
                              style={{ backgroundColor: styles.surface, color: styles.text, borderColor: styles.border }}
                           >
                              <PortfolioRenderer data={deferredDraftData || draftData!} isMobilePreview={false} />
                              <PublicFooter
                                 primaryColor={styles.primaryHex}
                                 backgroundColor={styles.surface}
                                 textColor={styles.text}
                                 accentTextColor={styles.accentText}
                                 borderColor={styles.border}
                              />
                           </div>
                        );
                     })() : (() => {
                        const styles = getThemeStyles(deferredDraftData || draftData);
                        return (
                           /* Mobile Frame - Increased width to ~360px for better realism and space */
                           <div className="relative mx-auto border-[10px] border-[#111] rounded-lg h-[720px] w-[360px] overflow-hidden flex flex-col">
                              <div className="absolute top-0 inset-x-0 h-7 bg-[#111] z-20 flex items-center justify-center shrink-0">
                                 <div className="w-24 h-4.5 bg-black rounded-full" />
                              </div>
                              <div
                                 className="flex-1 overflow-y-auto no-scrollbar pt-6"
                                 style={{ backgroundColor: styles.surface, color: styles.text }}
                              >
                                 <PortfolioRenderer data={deferredDraftData || draftData!} isMobilePreview={true} />
                                 <PublicFooter
                                    primaryColor={styles.primaryHex}
                                    backgroundColor={styles.surface}
                                    textColor={styles.text}
                                    accentTextColor={styles.accentText}
                                    borderColor={styles.border}
                                 />
                              </div>
                           </div>
                        );
                     })()}

                  </div>

               </div>

            </div>
            </DashboardErrorBoundary>
         </div>
      </div>
   );
}

export default function PortfolioManagement() {
   return (
      <Suspense fallback={<PortfolioSkeleton />}>
         <PortfolioManagementContent />
      </Suspense>
   );
}
