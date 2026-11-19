import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Pencil, X } from "lucide-react";
import type { Plot } from "@/hooks/usePlots";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { MentionText } from "@/components/mentions/MentionText";
import { ChronicleDate } from "@/components/ChronicleDate";
import { statusBadgeClass } from "@/lib/statusColors";

interface Linked { id: string; label: string }
interface Props {
  story: Plot;
  position: number;
  total: number;
  characters: Linked[];
  sessions: Linked[];
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onEdit: (story: Plot) => void;
}

function LinkList({ title, items, base }: { title: string; items: Linked[]; base: string }) {
  return <section className="space-y-2">
    <h3 className="font-label text-sm text-muted-foreground">{title} ({items.length})</h3>
    {items.length === 0 ? <p className="text-sm text-muted-foreground">None linked yet.</p> :
      <ul className="flex flex-wrap gap-1.5">{items.map(i => <li key={i.id}>
        <Link to={`${base}/${i.id}`} className="inline-block rounded border border-border bg-surface-2 px-2 py-0.5 text-sm hover:text-primary">{i.label}</Link>
      </li>)}</ul>}
  </section>;
}

function PreviewContent({ story, position, total, characters, sessions, onClose, onPrevious, onNext, onEdit }: Props) {
  return <>
    <div className="flex items-center justify-between gap-2 border-b border-border pb-3 pr-8 lg:pr-0">
      <span className="text-sm text-muted-foreground">{position + 1} of {total}</span>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous story" title="Previous story" disabled={position <= 0} onClick={onPrevious}><ArrowLeft /></Button>
        <Button variant="ghost" size="icon" aria-label="Next story" title="Next story" disabled={position >= total - 1} onClick={onNext}><ArrowRight /></Button>
        <Button variant="ghost" size="icon" className="hidden lg:inline-flex" aria-label="Close preview" title="Close preview" onClick={onClose}><X /></Button>
      </div>
    </div>
    <div className="flex items-start gap-3 pt-5">
      <BookOpen className="h-8 w-8 shrink-0 text-primary" />
      <div className="min-w-0 space-y-2">
        <h2 className="font-label text-xl break-words">{story.title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={statusBadgeClass("plot", story.status)}>{story.status}</Badge>
          <span className="text-sm text-muted-foreground">Priority: {story.priority}</span>
        </div>
        <ChronicleDate inGameStart={story.in_game_date_start} inGameEnd={story.in_game_date_end} prefix="Set in" withIcon as="div" className="text-sm" />
      </div>
    </div>
    <div className="flex flex-wrap gap-2 py-5">
      <Button asChild variant="outline" size="sm"><Link to={`/stories/${story.id}`}><ExternalLink />Full story</Link></Button>
      <Button variant="secondary" size="sm" offlineDisabled onClick={() => onEdit(story)}><Pencil />Edit</Button>
    </div>
    <div className="space-y-5 border-t border-border py-5">
      {[["Summary", story.summary], ["Description", story.description]].filter(([, t]) => t?.trim()).map(([label, text]) => <section key={label} className="space-y-2">
        <h3 className="font-label text-sm text-muted-foreground">{label}</h3>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed"><MentionText text={text || ""} /></p>
      </section>)}
      <LinkList title="Characters" items={characters} base="/characters" />
      <LinkList title="Sessions" items={sessions} base="/sessions" />
    </div>
  </>;
}

export function StoryPreview(props: Props) {
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  if (!desktop) return <Sheet open onOpenChange={o => { if (!o) props.onClose(); }}>
    <SheetContent className="w-full sm:max-w-md overflow-y-auto pb-24" aria-describedby="story-preview-description">
      <SheetTitle className="sr-only">Story preview: {props.story.title}</SheetTitle>
      <SheetDescription id="story-preview-description" className="sr-only">Story overview</SheetDescription>
      <PreviewContent {...props} />
    </SheetContent>
  </Sheet>;
  return <aside aria-label="Story preview" className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto border-l border-border bg-surface-1 px-5 pb-5 min-w-0"><PreviewContent {...props} /></aside>;
}
