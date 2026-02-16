import { useClearCompleted } from '../../hooks/useTodos';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface TodoToolbarProps {
  filter: 'all' | 'active' | 'completed';
  onFilterChange: (filter: 'all' | 'active' | 'completed') => void;
  counts: {
    total: number;
    active: number;
    completed: number;
  };
  completedIndices: number[];
}

export default function TodoToolbar({
  filter,
  onFilterChange,
  counts,
  completedIndices,
}: TodoToolbarProps) {
  const clearCompleted = useClearCompleted();

  const handleClearCompleted = async () => {
    try {
      await clearCompleted.mutateAsync(completedIndices);
      toast.success('Completed to-dos cleared');
    } catch (error) {
      toast.error('Failed to clear completed to-dos');
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card rounded-lg border border-border p-4 shadow-soft">
      <div className="flex items-center gap-4">
        <Tabs value={filter} onValueChange={(v) => onFilterChange(v as any)}>
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="text-xs">
                {counts.total}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="active" className="gap-2">
              Active
              <Badge variant="secondary" className="text-xs">
                {counts.active}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              Completed
              <Badge variant="secondary" className="text-xs">
                {counts.completed}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {counts.completed > 0 && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-destructive hover:text-destructive"
              disabled={clearCompleted.isPending}
            >
              {clearCompleted.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Clear Completed
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear Completed To-Dos</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete all {counts.completed} completed to-do
                {counts.completed !== 1 ? 's' : ''}? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleClearCompleted}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Clear All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
