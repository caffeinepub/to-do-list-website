import { useState } from 'react';
import { useCompleteTodo, useUpdateTodoText, useRemoveTodo } from '../../hooks/useTodos';
import type { ToDoView } from '../../backend';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pencil, Trash2, Check, X } from 'lucide-react';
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
} from '@/components/ui/alert-dialog';

interface TodoItemRowProps {
  todo: ToDoView;
  index: number;
}

export default function TodoItemRow({ todo, index }: TodoItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const completeTodo = useCompleteTodo();
  const updateTodo = useUpdateTodoText();
  const removeTodo = useRemoveTodo();

  const handleToggleComplete = async () => {
    if (todo.completed) return; // Already completed
    
    try {
      await completeTodo.mutateAsync(index);
    } catch (error) {
      toast.error('Failed to mark as complete');
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setEditText(todo.text);
  };

  const handleSaveEdit = async () => {
    if (!editText.trim()) {
      toast.error('To-do text cannot be empty');
      return;
    }

    if (editText.trim() === todo.text) {
      setIsEditing(false);
      return;
    }

    try {
      await updateTodo.mutateAsync({ index, text: editText });
      setIsEditing(false);
      toast.success('To-do updated');
    } catch (error) {
      toast.error('Failed to update to-do');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(todo.text);
  };

  const handleDelete = async () => {
    try {
      await removeTodo.mutateAsync(index);
      toast.success('To-do deleted');
    } catch (error) {
      toast.error('Failed to delete to-do');
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors group">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={handleToggleComplete}
          disabled={todo.completed || completeTodo.isPending}
          className="mt-0.5"
        />

        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            <Input
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit();
                if (e.key === 'Escape') handleCancelEdit();
              }}
              disabled={updateTodo.isPending}
              autoFocus
              className="h-9"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSaveEdit}
              disabled={updateTodo.isPending}
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCancelEdit}
              disabled={updateTodo.isPending}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <>
            <span
              className={`flex-1 ${
                todo.completed
                  ? 'line-through text-muted-foreground'
                  : 'text-foreground'
              }`}
            >
              {todo.text}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {!todo.completed && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleStartEdit}
                  className="h-8 w-8 p-0"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDeleteDialog(true)}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete To-Do</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this to-do? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
