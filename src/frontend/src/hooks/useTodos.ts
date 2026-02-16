import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ToDoView } from '../backend';

export function useGetTodos() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ToDoView[]>({
    queryKey: ['todos'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTodos();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error('Actor not available');
      if (!text.trim()) throw new Error('To-do text cannot be empty');
      await actor.addTodo(text.trim());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (error: Error) => {
      console.error('Failed to add todo:', error);
      throw new Error('Failed to add to-do. Please try again.');
    },
  });
}

export function useCompleteTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (index: number) => {
      if (!actor) throw new Error('Actor not available');
      await actor.completeTodo(BigInt(index));
    },
    onMutate: async (index) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData<ToDoView[]>(['todos']);
      
      if (previousTodos) {
        const newTodos = [...previousTodos];
        newTodos[index] = { ...newTodos[index], completed: true };
        queryClient.setQueryData(['todos'], newTodos);
      }
      
      return { previousTodos };
    },
    onError: (error: Error, _index, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
      console.error('Failed to complete todo:', error);
      throw new Error('Failed to mark as complete. Please try again.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}

export function useUpdateTodoText() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ index, text }: { index: number; text: string }) => {
      if (!actor) throw new Error('Actor not available');
      if (!text.trim()) throw new Error('To-do text cannot be empty');
      await actor.updateTodoText(BigInt(index), text.trim());
    },
    onMutate: async ({ index, text }) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData<ToDoView[]>(['todos']);
      
      if (previousTodos) {
        const newTodos = [...previousTodos];
        newTodos[index] = { ...newTodos[index], text };
        queryClient.setQueryData(['todos'], newTodos);
      }
      
      return { previousTodos };
    },
    onError: (error: Error, _variables, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
      console.error('Failed to update todo:', error);
      throw new Error('Failed to update to-do. Please try again.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}

export function useRemoveTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (index: number) => {
      if (!actor) throw new Error('Actor not available');
      await actor.removeTodo(BigInt(index));
    },
    onMutate: async (index) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData<ToDoView[]>(['todos']);
      
      if (previousTodos) {
        const newTodos = previousTodos.filter((_, i) => i !== index);
        queryClient.setQueryData(['todos'], newTodos);
      }
      
      return { previousTodos };
    },
    onError: (error: Error, _index, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
      console.error('Failed to remove todo:', error);
      throw new Error('Failed to delete to-do. Please try again.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}

export function useClearCompleted() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (completedIndices: number[]) => {
      if (!actor) throw new Error('Actor not available');
      // Remove in reverse order to maintain correct indices
      for (const index of completedIndices.sort((a, b) => b - a)) {
        await actor.removeTodo(BigInt(index));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (error: Error) => {
      console.error('Failed to clear completed:', error);
      throw new Error('Failed to clear completed items. Please try again.');
    },
  });
}
