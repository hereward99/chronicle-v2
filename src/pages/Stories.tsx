import { useEffect, useState } from "react";
import { StoryPreview } from "@/components/stories/StoryPreview";
import { useCharacters } from "@/hooks/useCharacters";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "@/components/onboarding/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EntityCard,
  EntityCardContent,
  EntityCardHeaderBar,
  CardIconAction,
} from "@/components/ui/entity-card";
import { statusBadgeClass } from "@/lib/statusColors";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, BookOpen, Clock, Users, Eye, Pencil, FileText, PanelRight } from "lucide-react";

import { ChronicleDate } from "@/components/ChronicleDate";
import { StoryCardSkeleton } from "@/components/skeletons/CardSkeleton";
import { CreatePlotDialog } from "@/components/dialogs/CreatePlotDialog";
import { EditPlotDialog } from "@/components/dialogs/EditPlotDialog";
import { ViewPlotDialog } from "@/components/dialogs/ViewPlotDialog";
import { usePlots, Plot } from "@/hooks/usePlots";
import { usePlotCharacters } from "@/hooks/usePlotCharacters";
import { useSessions } from "@/hooks/useSessions";
import { MentionText } from "@/components/mentions/MentionText";
import { TextHighlight } from "@/components/ui/text-highlight";
import { useSearchHighlight } from "@/hooks/useSearchHighlight";
import { useRestorableState, useScrollRestore } from "@/hooks/useRestorableState";

const Stories = () => {
  useScrollRestore("/stories");
  const [searchTerm, setSearchTerm] = useRestorableState("stories:search", "");
  const [viewingPlot, setViewingPlot] = useState<Plot | null>(null);
  const navigate = useNavigate();
  const [editingPlot, setEditingPlot] = useState<Plot | null>(null);
  const { plots, loading, refetch } = usePlots();
  const { searchQuery: highlightQuery } = useSearchHighlight();
  const { getCharactersForPlot } = usePlotCharacters();
  const { sessions } = useSessions();
  const { characters } = useCharacters();
  const [tab, setTab] = useState("all");
  const [previewIdentity, setPreviewIdentity] = useState<{ id: string; chronicleId: string } | null>(null);

  const getCharacterCountForPlot = (plotId: string) => {
    return getCharactersForPlot(plotId).length;
  };

  const getSessionCountForPlot = (plotId: string) => {
    return sessions.filter(session => session.plot_id === plotId).length;
  };

  // status colors now centralised in @/lib/statusColors



  const getFilteredStories = (status?: string) => {
    let filtered = plots.filter(story =>
      story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (story.summary && story.summary.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (story.description && story.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (status && status !== 'all') {
      filtered = filtered.filter(story => 
        story.status.toLowerCase() === status.toLowerCase()
      );
    }

    return filtered;
  };

  const orderedStories = getFilteredStories(tab);
  const previewPosition = previewIdentity ? orderedStories.findIndex(p => p.id === previewIdentity.id && p.chronicle_id === previewIdentity.chronicleId) : -1;
  const preview = previewPosition >= 0 ? orderedStories[previewPosition] : null;
  useEffect(() => {
    if (!loading && previewIdentity && previewPosition < 0) setPreviewIdentity(null);
  }, [loading, previewIdentity, previewPosition]);
  const showPreview = (p: Plot) => setPreviewIdentity({ id: p.id, chronicleId: p.chronicle_id });
  const gridCols = preview ? "md:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";

  const getImageAttachments = (attachments: any[]) => {
    return attachments?.filter(att => {
      if (att.type?.startsWith('image/')) return true;
      const name = att.name?.toLowerCase() || '';
      // Fallback by extension for cases where content-type is missing or generic
      return /(\.(png|jpe?g|gif|webp|bmp|svg|heic|heif|tif|tiff))$/i.test(name);
    }) || [];
  };
  const getDocumentAttachments = (attachments: any[]) => {
    return attachments?.filter(att => 
      att.type?.includes('pdf') || 
      att.type?.includes('document') || 
      att.type?.includes('text') ||
      att.name?.match(/\.(pdf|doc|docx|txt|rtf)$/i)
    ) || [];
  };

  const activeHighlight = highlightQuery || searchTerm;

  const renderStoryCard = (story: Plot) => (
    <EntityCard key={story.id} entityId={story.id}>
      <EntityCardHeaderBar
        leading={<BookOpen className="h-5 w-5 text-primary" />}
        title={
          <span className="break-words">
            <TextHighlight text={story.title} highlight={activeHighlight} />
          </span>

        }
        badge={
          <Badge className={statusBadgeClass("plot", story.status)}>
            {story.status}
          </Badge>
        }
        actions={
          <>
            <CardIconAction label={`Preview ${story.title}`} onClick={() => showPreview(story)}>
              <PanelRight className="h-4 w-4" />
            </CardIconAction>
            <CardIconAction label="View story" onClick={() => navigate(`/stories/${story.id}`)}>
              <Eye className="h-4 w-4" />
            </CardIconAction>
            <CardIconAction label="Edit story" onClick={() => setEditingPlot(story)}>
              <Pencil className="h-4 w-4" />
            </CardIconAction>
          </>
        }
      />
      <EntityCardContent className="pt-0">
        <div className="space-y-2">
          {activeHighlight ? (
            <TextHighlight
              text={story.summary || story.description || "No summary provided"}
              className="text-sm text-muted-foreground line-clamp-3 block"
              highlight={activeHighlight}
            />
          ) : (
            <MentionText
              text={story.summary || story.description || "No summary provided"}
              className="text-sm text-muted-foreground line-clamp-3 block"
            />
          )}

          <div className="flex items-center text-sm text-muted-foreground pt-2">
            <Clock className="h-4 w-4 mr-2" />
            {getSessionCountForPlot(story.id)} session{getSessionCountForPlot(story.id) !== 1 ? 's' : ''} played
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Users className="h-4 w-4 mr-2" />
            {getCharacterCountForPlot(story.id)} character{getCharacterCountForPlot(story.id) !== 1 ? 's' : ''} assigned
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4 mr-2" />
            Priority: {story.priority}
          </div>
          <ChronicleDate
            inGameStart={story.in_game_date_start}
            inGameEnd={story.in_game_date_end}
            prefix="Set in"
            withIcon
            as="div"
            className="text-sm"
          />

          {/* Image Thumbnails */}
          {getImageAttachments(story.attachments || []).length > 0 && (
            <div className="flex gap-2 pt-2">
              {getImageAttachments(story.attachments || []).slice(0, 3).map((img, idx) => (
                <div key={idx} className="relative w-16 h-16 rounded overflow-hidden border border-border">
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                </div>
              ))}
              {getImageAttachments(story.attachments || []).length > 3 && (
                <div className="w-16 h-16 rounded border border-border flex items-center justify-center bg-secondary">
                  <span className="text-xs text-muted-foreground">
                    +{getImageAttachments(story.attachments || []).length - 3}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Document Buttons */}
          {getDocumentAttachments(story.attachments || []).length > 0 && (
            <div className="pt-2 space-y-1">
              {getDocumentAttachments(story.attachments || []).map((doc, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => window.open(doc.url, '_blank')}
                >
                  <FileText className="h-3 w-3 mr-2" />
                  <span className="truncate text-xs">{doc.name}</span>
                </Button>
              ))}
            </div>
          )}
        </div>
      </EntityCardContent>
    </EntityCard>
  );


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Stories</h1>
          <p className="text-muted-foreground">
            Manage your chronicle's ongoing and planned storylines
          </p>
        </div>
        <CreatePlotDialog onCreated={refetch}>
          <Button data-shortcut="new" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-crimson">
            <Plus className="h-4 w-4 mr-2" />
            New Story
          </Button>
        </CreatePlotDialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search stories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <div className={preview ? "grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]" : "min-w-0"}>
      <Tabs value={tab} onValueChange={setTab} className="space-y-4 min-w-0">
        <TabsList className="bg-secondary">
          <TabsTrigger value="all">All Stories</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="planned">Planned</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => <StoryCardSkeleton key={i} />)}
            </div>
          ) : getFilteredStories().length > 0 ? (
            <div className={`grid gap-4 ${gridCols}`}>
              {getFilteredStories().map(renderStoryCard)}
            </div>
          ) : searchTerm ? (
            <EmptyState
              icon={<BookOpen className="h-7 w-7" />}
              title="No stories found"
              description="Try adjusting your search terms."
            />
          ) : (
            <EmptyState
              icon={<BookOpen className="h-7 w-7" />}
              title="No stories yet"
              description="Stories are the plotlines driving your chronicle — political schemes, ancient mysteries, or personal vendettas."
              tip="Create a story, then link sessions and characters to it. Use @ in descriptions to cross-reference entities."
              action={
                <CreatePlotDialog onCreated={refetch}>
                  <Button className="bg-gradient-blood hover:opacity-90 shadow-crimson">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Story
                  </Button>
                </CreatePlotDialog>
              }
            />
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => <StoryCardSkeleton key={i} />)}
            </div>
          ) : getFilteredStories('active').length > 0 ? (
            <div className={`grid gap-4 ${gridCols}`}>
              {getFilteredStories('active').map(renderStoryCard)}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No active stories found
            </div>
          )}
        </TabsContent>

        <TabsContent value="planned" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => <StoryCardSkeleton key={i} />)}
            </div>
          ) : getFilteredStories('planned').length > 0 ? (
            <div className={`grid gap-4 ${gridCols}`}>
              {getFilteredStories('planned').map(renderStoryCard)}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No planned stories found
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => <StoryCardSkeleton key={i} />)}
            </div>
          ) : getFilteredStories('completed').length > 0 ? (
            <div className={`grid gap-4 ${gridCols}`}>
              {getFilteredStories('completed').map(renderStoryCard)}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No completed stories found
            </div>
          )}
        </TabsContent>
      </Tabs>
      {preview && <StoryPreview story={preview} position={previewPosition} total={orderedStories.length}
        characters={getCharactersForPlot(preview.id).map(id => ({ id, label: characters.find(c => c.id === id)?.name ?? "Unknown" }))}
        sessions={sessions.filter(x => x.plot_id === preview.id).map(x => ({ id: x.id, label: x.title }))}
        onClose={() => setPreviewIdentity(null)}
        onPrevious={() => showPreview(orderedStories[previewPosition - 1] ?? preview)}
        onNext={() => showPreview(orderedStories[previewPosition + 1] ?? preview)}
        onEdit={setEditingPlot} />}
      </div>

      <ViewPlotDialog
        plot={viewingPlot}
        open={!!viewingPlot}
        onOpenChange={(open) => !open && setViewingPlot(null)}
      />

      {editingPlot && (
        <EditPlotDialog
          plot={editingPlot}
          open={!!editingPlot}
          onOpenChange={(open) => !open && setEditingPlot(null)}
          onUpdated={() => {
            setEditingPlot(null);
            refetch();
          }}
        />
      )}
    </div>
  );
};

export default Stories;
