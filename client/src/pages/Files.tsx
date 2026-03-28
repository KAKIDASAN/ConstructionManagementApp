import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUp, Trash2, File, Image, FileText , Zap } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export default function Files() {
  const utils = trpc.useUtils();
  const files = trpc.files.listMine.useQuery();
  const upload = trpc.files.upload.useMutation({
    onSuccess: () => { utils.files.listMine.invalidate(); toast.success("File uploaded!"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteFile = trpc.files.delete.useMutation({
    onSuccess: () => { utils.files.listMine.invalidate(); toast.success("Deleted"); },
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error("File must be under 10MB");
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        upload.mutate({ filename: file.name, mimeType: file.type, base64 });
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const getIcon = (mime: string) => {
    if (mime?.startsWith("image/")) return <Image className="h-8 w-8 text-blue-400" />;
    if (mime?.includes("pdf")) return <FileText className="h-8 w-8 text-red-400" />;
    return <File className="h-8 w-8 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">My Files</h1>
          <p className="text-muted-foreground mt-1">Upload and manage project files</p>
        </div>
        <div>
          <input ref={inputRef} type="file" className="hidden" onChange={handleUpload} accept="image/*,.pdf,.doc,.docx,.dwg" />
          <Button onClick={() => inputRef.current?.click()} disabled={uploading || upload.isPending}>
            <FileUp className="h-4 w-4 mr-2" />{upload.isPending ? "Uploading..." : "Upload File"}
          </Button>
        </div>
      </div>

      {files.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !files.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><FileUp className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No files uploaded</h3><p className="text-muted-foreground mt-1">Upload images, designs, or documents.</p></div></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {files.data.map((f: any) => (
            <div key={f.id} className="tesla-glass rounded-xl tesla-card-hover group">
              <div className="p-4">
                {f.mimeType?.startsWith("image/") && f.url ? (
                  <a href={f.url} target="_blank" rel="noopener noreferrer">
                    <img src={f.url} alt={f.filename} className="rounded-lg w-full h-32 object-cover mb-3" />
                  </a>
                ) : (
                  <div className="flex items-center justify-center h-32 bg-muted/30 rounded-lg mb-3">
                    {getIcon(f.mimeType)}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{f.filename}</p>
                    <p className="text-xs text-muted-foreground">{f.size ? `${(f.size / 1024).toFixed(1)} KB` : ""}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={() => deleteFile.mutate({ id: f.id })}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
