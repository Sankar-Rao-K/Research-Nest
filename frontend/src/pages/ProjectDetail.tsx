import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, FileText, Download, UploadCloud, Crown,
  Bell, UserPlus, Trash2, Eye, FolderPlus, Folder,
  FolderOpen, GitCommit, Clock, ChevronRight, ChevronDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ROLES } from "@/constants";

/* ─── constants ─────────────────────────────────────────────────── */
const VALID_TRANSITIONS: Record<string, string[]> = {
  PROPOSED: ["ACTIVE"], ACTIVE: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["COMPLETED", "ACTIVE"],
  COMPLETED: ["ARCHIVED"], ARCHIVED: [],
};
const DOMAIN_ROLES = [
  "Frontend","Backend","Full Stack","Integration",
  "Testing / QA","UI/UX Design","Database","DevOps",
  "Research","Documentation",
];
const MEMBER_EDITABLE = ["PROPOSED","ACTIVE","UNDER_REVIEW"];

/* ─── helpers ────────────────────────────────────────────────────── */
function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024*1024) return `${(b/1024).toFixed(1)} KB`;
  return `${(b/1024/1024).toFixed(1)} MB`;
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day:"2-digit", month:"short", year:"numeric",
    hour:"2-digit", minute:"2-digit",
  });
}
function fileEmoji(name: string) {
  const e = name.split(".").pop()?.toLowerCase() ?? "";
  const m: Record<string,string> = {
    pdf:"📄",doc:"📝",docx:"📝",xls:"📊",xlsx:"📊",
    ppt:"📑",pptx:"📑",zip:"🗜",rar:"🗜",
    jpg:"🖼",jpeg:"🖼",png:"🖼",gif:"🖼",svg:"🖼",
    mp4:"🎬",avi:"🎬",mov:"🎬",mp3:"🎵",wav:"🎵",
    py:"🐍",js:"📜",ts:"📜",java:"☕",cpp:"⚙️",
    html:"🌐",css:"🎨",json:"📋",xml:"📋",txt:"📃",
    ipynb:"🔬",sql:"🗃",sh:"🖥",
  };
  return m[e] ?? "📁";
}

/* ─── types ──────────────────────────────────────────────────────── */
interface FileEntry {
  fileName: string;
  displayName: string;
  size: number;
  folder: string;
  uploadedBy: string;
  uploadedAt: string;
  commitMessage: string;
}
interface CommitEntry {
  commitId: string;
  fileName: string;
  displayName: string;
  folder: string;
  commitMessage: string;
  uploadedBy: string;
  uploadedAt: string;
  size: number;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* project + members */
  const [project, setProject]   = useState<any>(null);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [addStudentId, setAddStudentId]   = useState("");
  const [addDomain, setAddDomain]         = useState("Frontend");
  const [addRole, setAddRole]             = useState("MEMBER");
  const [addingMember, setAddingMember]   = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [removePending, setRemovePending] = useState<{studentId:number;name:string}|null>(null);
  const [reviewConfirm, setReviewConfirm] = useState(false);

  /* files + folders */
  const [files, setFiles]           = useState<FileEntry[]>([]);
  const [commits, setCommits]       = useState<CommitEntry[]>([]);
  const [folders, setFolders]       = useState<string[]>(["root"]);
  const [activeFolder, setActiveFolder] = useState("root");
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(["root"]));
  const [newFolderName, setNewFolderName]   = useState("");
  const [showNewFolder, setShowNewFolder]   = useState(false);
  const [commitMsg, setCommitMsg]   = useState("");
  const [uploading, setUploading]   = useState(false);

  /* ── load ── */
  const load = () =>
    api.get(`/projects/${id}`).then(r => setProject(r.data)).catch(()=>{});

  const loadFiles = () =>
    api.get(`/files/${id}`).then(r => {
      const f: FileEntry[] = r.data.files ?? [];
      setFiles(f);
      // derive unique folders
      const foldSet = new Set<string>(["root"]);
      f.forEach((x:FileEntry) => { if(x.folder) foldSet.add(x.folder); });
      setFolders(Array.from(foldSet));
      // commits = all files sorted by date desc
      const c: CommitEntry[] = f.map((x:FileEntry) => ({
        commitId:      x.fileName.split("_")[0],
        fileName:      x.fileName,
        displayName:   x.displayName,
        folder:        x.folder || "root",
        commitMessage: x.commitMessage || "No commit message",
        uploadedBy:    x.uploadedBy || "Unknown",
        uploadedAt:    x.uploadedAt || new Date().toISOString(),
        size:          x.size,
      }));
      c.sort((a,b)=> new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      setCommits(c);
    }).catch(()=>{});

  useEffect(()=>{ load(); loadFiles(); },[id]);
  useEffect(()=>{
    if(showAddMember)
      api.get("/users/students").then(r=>setAllStudents(r.data)).catch(()=>{});
  },[showAddMember]);

  if(!project) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;

  /* ── permissions ── */
  const isStaff   = user?.role === ROLES.STAFF;
  const isAdmin   = user?.role === ROLES.ADMIN;
  const isStudent = user?.role === ROLES.STUDENT;
  const canManage = isStaff || isAdmin;
  const myMember  = project.members?.find((m:any)=>String(m.studentId)===String(user?.id));
  const isLeader  = myMember?.role === "LEADER";
  const isMember  = !!myMember;
  const canUpload      = canManage || (isStudent && isMember);
  const canViewFiles   = canManage || (isStudent && isMember);
  const canEditMembers = canManage && MEMBER_EDITABLE.includes(project.status);
  const nextStatuses   = VALID_TRANSITIONS[project.status] ?? [];
  const assignedIds    = (project.members??[]).map((m:any)=>m.studentId);
  const availableStudents = allStudents.filter(s=>
    !assignedIds.includes(s.studentId) &&
    `${s.fullName} ${s.enrollmentNo}`.toLowerCase().includes(studentSearch.toLowerCase())
  );

  /* ── actions ── */
  const updateStatus = async (status:string) => {
    try { await api.patch(`/projects/${id}/status?status=${status}`); toast({title:"Status updated"}); load(); }
    catch(e:any){ toast({title:"Failed",description:e?.response?.data?.message,variant:"destructive"}); }
  };

  const raiseReview = async () => {
    try { await api.post(`/projects/${id}/review-request`); toast({title:"Review request sent"}); }
    catch(e:any){ toast({title:"Failed",description:e?.response?.data?.message,variant:"destructive"}); }
    setReviewConfirm(false);
  };

  const doAddMember = async () => {
    if(!addStudentId){ toast({title:"Select a student",variant:"destructive"}); return; }
    setAddingMember(true);
    try {
      await api.post(`/projects/${id}/members`,{studentId:parseInt(addStudentId),role:addRole,domainRole:addDomain});
      toast({title:"Student added"}); setShowAddMember(false); setAddStudentId(""); setStudentSearch(""); load();
    } catch(e:any){ toast({title:"Failed",description:e?.response?.data?.message,variant:"destructive"}); }
    finally{ setAddingMember(false); }
  };

  const doRemoveMember = async () => {
    if(!removePending) return;
    try { await api.delete(`/projects/${id}/members/${removePending.studentId}`); toast({title:"Member removed"}); load(); }
    catch(e:any){ toast({title:"Failed",description:e?.response?.data?.message,variant:"destructive"}); }
    setRemovePending(null);
  };

  /* ── folder ── */
  const createFolder = () => {
    const name = newFolderName.trim().replace(/[^a-zA-Z0-9_\- ]/g,"");
    if(!name){ toast({title:"Enter a valid folder name",variant:"destructive"}); return; }
    if(folders.includes(name)){ toast({title:"Folder already exists",variant:"destructive"}); return; }
    setFolders(prev=>[...prev, name]);
    setExpandedFolders(prev=>new Set([...prev, name]));
    setActiveFolder(name);
    setNewFolderName("");
    setShowNewFolder(false);
    toast({title:`Folder "${name}" created`});
  };

  const toggleFolder = (f:string) =>
    setExpandedFolders(prev=>{
      const s = new Set(prev);
      s.has(f) ? s.delete(f) : s.add(f);
      return s;
    });

  /* ── upload ── */
  const onFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list    = Array.from(e.target.files ?? []);
    const inputEl = e.target;
    if(!list.length) return;
    if(!commitMsg.trim()){
      toast({title:"Enter a commit message before uploading",variant:"destructive"});
      return;
    }
    setUploading(true);
    try {
      for(const file of list){
        const fd = new FormData();
        fd.append("file", file);
        fd.append("projectId", id!);
        fd.append("folder", activeFolder);
        fd.append("commitMessage", commitMsg);
        await api.post("/files/upload", fd);
      }
      toast({title:`${list.length} file(s) committed to "${activeFolder}"`});
      setCommitMsg("");
      loadFiles();
    } catch(err:any){
      toast({title:"Upload failed",description:err?.response?.data?.message,variant:"destructive"});
    } finally {
      setUploading(false);
      if(inputEl) inputEl.value="";
    }
  };

  /* ── download / view ── */
  const downloadFile = async (fileName:string, displayName:string) => {
    try {
      const res = await api.get(`/files/download/${id}/${fileName}`,{responseType:"blob"});
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement("a");
      a.href=url; a.download=displayName;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch { toast({title:"Download failed",variant:"destructive"}); }
  };

  const viewFile = async (fileName:string, displayName:string) => {
    try {
      const res  = await api.get(`/files/download/${id}/${fileName}`,{responseType:"blob"});
      const type = res.headers["content-type"] ?? "application/octet-stream";
      const url  = URL.createObjectURL(res.data);
      const viewable = type.startsWith("image/")||type==="application/pdf"
                    ||type.startsWith("text/")||type.startsWith("video/");
      if(viewable) window.open(url,"_blank");
      else { const a=document.createElement("a"); a.href=url; a.download=displayName; a.click(); URL.revokeObjectURL(url); }
    } catch { toast({title:"Cannot open file",variant:"destructive"}); }
  };

  /* ── folder sidebar ── */
  const FolderTree = () => (
    <div className="space-y-0.5">
      {folders.map(f=>{
        const folderFiles = files.filter(x=>(x.folder||"root")===f);
        const isOpen      = expandedFolders.has(f);
        const isActive    = activeFolder === f;
        return (
          <div key={f}>
            <button
              onClick={()=>{ toggleFolder(f); setActiveFolder(f); }}
              className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-left transition-colors
                ${isActive?"bg-primary/10 text-primary font-medium":"hover:bg-muted/60"}`}
            >
              {isOpen
                ? <FolderOpen className="h-4 w-4 shrink-0 text-amber-500" />
                : <Folder    className="h-4 w-4 shrink-0 text-amber-500" />}
              <span className="flex-1 truncate">{f==="root"?"📁 Root":f}</span>
              <span className="text-xs text-muted-foreground">{folderFiles.length}</span>
              {isOpen ? <ChevronDown className="h-3 w-3"/> : <ChevronRight className="h-3 w-3"/>}
            </button>
          </div>
        );
      })}
    </div>
  );

  /* ── files in active folder ── */
  const activeFolderFiles = files.filter(f=>(f.folder||"root")===activeFolder);

  return (
    <div className="space-y-6">
      {/* back */}
      <Button variant="ghost" size="sm" asChild>
        <Link to={isAdmin?"/admin/projects":isStaff?"/staff/projects":"/student/projects"}>
          <ArrowLeft className="mr-1.5 h-4 w-4"/>Back
        </Link>
      </Button>

      {/* header */}
      <PageHeader
        title={project.title}
        description={project.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status}/>
            {canManage && nextStatuses.length>0 && (
              <Select onValueChange={updateStatus}>
                <SelectTrigger className="h-9 w-48"><SelectValue placeholder="Change status"/></SelectTrigger>
                <SelectContent>{nextStatuses.map(s=><SelectItem key={s} value={s}>{s.replace("_"," ")}</SelectItem>)}</SelectContent>
              </Select>
            )}
            {isStudent && isLeader && project.status==="ACTIVE" && (
              <Button size="sm" variant="outline" onClick={()=>setReviewConfirm(true)}>
                <Bell className="mr-1.5 h-4 w-4"/>Request Review
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="members">Team ({project.members?.length??0})</TabsTrigger>
              <TabsTrigger value="files">Files ({files.length})</TabsTrigger>
              <TabsTrigger value="timeline">Timeline ({commits.length})</TabsTrigger>
              <TabsTrigger value="marks">Marks</TabsTrigger>
            </TabsList>

            {/* ── Overview ── */}
            <TabsContent value="overview" className="mt-4">
              <Card>
                <CardHeader><CardTitle>Project Information</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div><span className="font-medium">Domain: </span>{project.domain??"—"}</div>
                  <div><span className="font-medium">Start: </span>{project.startDate??"—"}</div>
                  <div><span className="font-medium">End: </span>{project.endDate??"—"}</div>
                  <div><span className="font-medium">Mentor: </span>{project.staffName}</div>
                  <div className="pt-2 text-muted-foreground">{project.description}</div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Team ── */}
            <TabsContent value="members" className="mt-4 space-y-3">
              {canEditMembers && (
                <Button size="sm" variant="outline" onClick={()=>setShowAddMember(v=>!v)}>
                  <UserPlus className="mr-1.5 h-4 w-4"/>
                  {showAddMember?"Cancel":"Add Student to Project"}
                </Button>
              )}
              {showAddMember && canEditMembers && (
                <Card className="border-primary/30">
                  <CardHeader><CardTitle className="text-base">Add Student</CardTitle></CardHeader>
                  <CardContent className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Search</Label>
                      <Input placeholder="Name, enrollment…" value={studentSearch} onChange={e=>setStudentSearch(e.target.value)}/>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Student</Label>
                      <Select value={addStudentId} onValueChange={setAddStudentId}>
                        <SelectTrigger><SelectValue placeholder="Choose…"/></SelectTrigger>
                        <SelectContent className="max-h-56">
                          {availableStudents.length===0
                            ? <SelectItem value="none" disabled>No available students</SelectItem>
                            : availableStudents.map(s=>(
                                <SelectItem key={s.studentId} value={String(s.studentId)}>
                                  {s.fullName} — {s.enrollmentNo}
                                </SelectItem>
                              ))
                          }
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Domain Role</Label>
                      <Select value={addDomain} onValueChange={setAddDomain}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>{DOMAIN_ROLES.map(r=><SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Project Role</Label>
                      <Select value={addRole} onValueChange={setAddRole}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MEMBER">Member</SelectItem>
                          <SelectItem value="LEADER">Leader</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      <Button onClick={doAddMember} disabled={addingMember||!addStudentId}>
                        {addingMember&&<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"/>}
                        Add to Project
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Enrollment</th>
                        <th className="px-4 py-2 text-left">Role</th>
                        <th className="px-4 py-2 text-left">Domain</th>
                        {canEditMembers&&<th className="px-4 py-2 text-right">Remove</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {project.members?.map((m:any)=>(
                        <tr key={m.studentId} className="border-t border-border">
                          <td className="px-4 py-2 font-medium">
                            <span className="flex items-center gap-2">
                              {m.studentName}
                              {m.role==="LEADER"&&<Crown className="h-4 w-4 text-amber-500"/>}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-muted-foreground">{m.enrollmentNo}</td>
                          <td className="px-4 py-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.role==="LEADER"?"bg-amber-100 text-amber-700":"bg-muted text-muted-foreground"}`}>{m.role}</span>
                          </td>
                          <td className="px-4 py-2 text-xs text-muted-foreground">{m.domainRole??"—"}</td>
                          {canEditMembers&&(
                            <td className="px-4 py-2 text-right">
                              {m.role!=="LEADER"&&(
                                <Button size="sm" variant="ghost" className="text-destructive"
                                  onClick={()=>setRemovePending({studentId:m.studentId,name:m.studentName})}>
                                  <Trash2 className="h-4 w-4"/>
                                </Button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Files ── */}
            <TabsContent value="files" className="mt-4">
              {!canViewFiles ? (
                <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Only project members can view files.</CardContent></Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-[220px_1fr]">
                  {/* Folder Sidebar */}
                  <Card className="h-fit">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">Folders</CardTitle>
                        {canUpload && (
                          <Button size="sm" variant="ghost" className="h-7 px-2"
                            onClick={()=>setShowNewFolder(v=>!v)}>
                            <FolderPlus className="h-4 w-4"/>
                          </Button>
                        )}
                      </div>
                      {showNewFolder && canUpload && (
                        <div className="mt-2 flex gap-1">
                          <Input
                            className="h-7 text-xs"
                            placeholder="Folder name…"
                            value={newFolderName}
                            onChange={e=>setNewFolderName(e.target.value)}
                            onKeyDown={e=>{ if(e.key==="Enter") createFolder(); }}
                            autoFocus
                          />
                          <Button size="sm" className="h-7 px-2 text-xs" onClick={createFolder}>+</Button>
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0">
                      <FolderTree/>
                    </CardContent>
                  </Card>

                  {/* Files Panel */}
                  <div className="space-y-3">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <FolderOpen className="h-4 w-4 text-amber-500"/>
                          {activeFolder==="root"?"Root":activeFolder}
                          <span className="text-xs font-normal text-muted-foreground">({activeFolderFiles.length} files)</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {/* Upload area */}
                        {canUpload && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              <Label className="text-xs">Commit Message *</Label>
                              <Textarea
                                rows={2}
                                placeholder={`Describe what you're uploading to "${activeFolder==="root"?"root":activeFolder}"… e.g. "Added circuit diagram for module 2"`}
                                value={commitMsg}
                                onChange={e=>setCommitMsg(e.target.value)}
                                className="text-sm resize-none"
                              />
                            </div>
                            <label className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-border bg-muted/30 px-4 py-4 transition hover:border-primary hover:bg-primary/5 ${uploading||!commitMsg.trim()?"pointer-events-none opacity-50":""}`}>
                              <UploadCloud className="h-6 w-6 text-muted-foreground shrink-0"/>
                              <div>
                                <p className="text-sm font-medium">{uploading?"Uploading…":"Click to upload files"}</p>
                                <p className="text-xs text-muted-foreground">Any type · Max 50 MB · Saved to "{activeFolder==="root"?"root":activeFolder}"</p>
                              </div>
                              <input ref={fileInputRef} type="file" multiple className="hidden" onChange={onFileUpload} disabled={uploading||!commitMsg.trim()}/>
                            </label>
                            {!commitMsg.trim()&&<p className="text-xs text-amber-600">⚠ Write a commit message before uploading</p>}
                          </div>
                        )}

                        {/* File list */}
                        {activeFolderFiles.length===0
                          ? <p className="py-6 text-center text-sm text-muted-foreground">No files in this folder yet.</p>
                          : <div className="space-y-2">
                              {activeFolderFiles.map(f=>(
                                <div key={f.fileName}
                                  className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2.5 gap-3">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-lg shrink-0">{fileEmoji(f.displayName)}</span>
                                    <div className="min-w-0">
                                      <p className="text-sm font-medium truncate" title={f.displayName}>{f.displayName}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {fmtSize(f.size)} · {f.uploadedBy} · {f.uploadedAt ? fmtDate(f.uploadedAt) : ""}
                                      </p>
                                      {f.commitMessage && (
                                        <p className="text-xs text-primary/80 flex items-center gap-1 mt-0.5">
                                          <GitCommit className="h-3 w-3"/>{f.commitMessage}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <Button variant="ghost" size="sm" title="View" onClick={()=>viewFile(f.fileName,f.displayName)}>
                                      <Eye className="h-4 w-4"/>
                                    </Button>
                                    <Button variant="ghost" size="sm" title="Download" onClick={()=>downloadFile(f.fileName,f.displayName)}>
                                      <Download className="h-4 w-4"/>
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                        }
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── Timeline ── */}
            <TabsContent value="timeline" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5"/>Commit Timeline
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">All file uploads with commit messages, newest first.</p>
                </CardHeader>
                <CardContent>
                  {commits.length===0
                    ? <p className="py-8 text-center text-sm text-muted-foreground">No commits yet. Upload files with a commit message to see history here.</p>
                    : (
                      <div className="relative space-y-0 pl-6">
                        {/* vertical line */}
                        <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-border"/>
                        {commits.map((c,i)=>(
                          <div key={c.commitId+i} className="relative pb-6 last:pb-0">
                            {/* dot */}
                            <div className="absolute -left-4 top-1 h-3 w-3 rounded-full border-2 border-primary bg-background"/>
                            <div className="rounded-lg border border-border bg-card px-4 py-3 space-y-1.5">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <GitCommit className="h-4 w-4 text-primary shrink-0"/>
                                  <span className="text-sm font-semibold">{c.commitMessage}</span>
                                </div>
                                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                  {c.commitId.slice(0,8)}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <span>{fileEmoji(c.displayName)}</span>
                                  <span className="font-medium text-foreground">{c.displayName}</span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <Folder className="h-3 w-3 text-amber-500"/>
                                  {c.folder==="root"?"Root":c.folder}
                                </span>
                                <span>{fmtSize(c.size)}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-0.5">
                                <span>👤 {c.uploadedBy}</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3"/>
                                  {fmtDate(c.uploadedAt)}
                                </span>
                                <div className="ml-auto flex gap-1">
                                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={()=>viewFile(c.fileName,c.displayName)}>
                                    <Eye className="mr-1 h-3 w-3"/>View
                                  </Button>
                                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={()=>downloadFile(c.fileName,c.displayName)}>
                                    <Download className="mr-1 h-3 w-3"/>Download
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  }
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Marks ── */}
            <TabsContent value="marks" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Assessment 1 /50</th>
                        <th className="px-4 py-2 text-left">Assessment 2 /50</th>
                        <th className="px-4 py-2 text-left">Total /100</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.members?.map((m:any)=>(
                        <tr key={m.studentId} className="border-t border-border">
                          <td className="px-4 py-2 font-medium">{m.studentName}</td>
                          <td className="px-4 py-2">{m.assessment1Marks??"—"}</td>
                          <td className="px-4 py-2">{m.assessment2Marks??"—"}</td>
                          <td className="px-4 py-2 font-semibold">
                            {m.assessment1Marks!=null&&m.assessment2Marks!=null ? m.assessment1Marks+m.assessment2Marks : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Technologies (Auto-detected)</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {project.technologies?.length>0
                ? project.technologies.map((t:any)=>(
                    <span key={t.techId} className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs">{t.name}</span>
                  ))
                : <p className="text-xs text-muted-foreground">Detected from uploaded files.</p>
              }
            </CardContent>
          </Card>
          {/* folder quick stats */}
          {canViewFiles && folders.length>1 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Folder Summary</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {folders.map(f=>{
                  const cnt = files.filter(x=>(x.folder||"root")===f).length;
                  return (
                    <button key={f} onClick={()=>setActiveFolder(f)}
                      className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-sm transition-colors ${activeFolder===f?"bg-primary/10 text-primary":"hover:bg-muted/60"}`}>
                      <span className="flex items-center gap-2">
                        <Folder className="h-4 w-4 text-amber-500 shrink-0"/>
                        {f==="root"?"Root":f}
                      </span>
                      <span className="text-xs text-muted-foreground">{cnt} file{cnt!==1?"s":""}</span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* dialogs */}
      <ConfirmDialog open={reviewConfirm} onOpenChange={v=>!v&&setReviewConfirm(false)}
        title="Request Project Review?" description="Send review request to your mentor?"
        confirmLabel="Send" destructive={false} onConfirm={raiseReview}/>
      <ConfirmDialog open={!!removePending} onOpenChange={v=>!v&&setRemovePending(null)}
        title="Remove Member?" description={`Remove "${removePending?.name}" from this project?`}
        confirmLabel="Remove" destructive onConfirm={doRemoveMember}/>
    </div>
  );
}