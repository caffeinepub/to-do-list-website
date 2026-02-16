import { useState, useMemo } from 'react';
import { useGetTodos } from '../../hooks/useTodos';
import TodoItemRow from './TodoItemRow';
import TodoToolbar from './TodoToolbar';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CheckCircle2 } from 'lucide-react';

type FilterType = 'all' | 'active' | 'completed';

export default function TodoList() {
  const { data: todos, isLoading, error } = useGetTodos();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const counts = useMemo(() => {
    if (!todos) return { total: 0, active: 0, completed: 0 };
    
    return {
      total: todos.length,
      active: todos.filter(t => !t.completed).length,
      completed: todos.filter(t => t.completed).length,
    };
  }, [todos]);

  const completedIndices = useMemo(() => {
    if (!todos) return [];
    return todos
      .map((todo, index) => (todo.completed ? index : -1))
      .filter(index => index !== -1);
  }, [todos]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading your to-dos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/50">
        <CardContent className="py-8 text-center">
          <p className="text-destructive">Failed to load to-dos. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  if (!todos || todos.length === 0) {
    return (
      <Card className="shadow-soft">
        <CardContent className="py-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 mx-auto text-muted-foreground/50" />
          <div>
            <p className="text-lg font-medium text-foreground">No to-dos yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first task to get started
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <TodoToolbar
        filter={filter}
        onFilterChange={setFilter}
        counts={counts}
        completedIndices={completedIndices}
      />
      
      <Card className="shadow-soft">
        <CardContent className="p-0">
          {filteredTodos.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">
                {filter === 'active' && 'No active to-dos'}
                {filter === 'completed' && 'No completed to-dos'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTodos.map((todo, index) => {
                const originalIndex = todos.findIndex(
                  t => t.text === todo.text && t.completed === todo.completed
                );
                return (
                  <TodoItemRow
                    key={originalIndex}
                    todo={todo}
                    index={originalIndex}
                  />
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
