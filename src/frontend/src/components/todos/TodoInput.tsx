import { useState } from 'react';
import { useAddTodo } from '../../hooks/useTodos';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function TodoInput() {
  const [text, setText] = useState('');
  const addTodo = useAddTodo();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      toast.error('Please enter a to-do item');
      return;
    }

    try {
      await addTodo.mutateAsync(text);
      setText('');
      toast.success('To-do added successfully');
    } catch (error) {
      toast.error('Failed to add to-do. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <Input
        placeholder="What needs to be done?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={addTodo.isPending}
        className="flex-1 h-11"
      />
      <Button
        type="submit"
        disabled={addTodo.isPending || !text.trim()}
        className="gap-2 h-11 px-6"
      >
        {addTodo.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Adding...
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            Add
          </>
        )}
      </Button>
    </form>
  );
}
