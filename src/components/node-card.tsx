'use client';

import React from 'react';
import { useNetwork, type Message } from '@/context/network-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Server,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  X,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const createMessageSchema = (availableNodes: number[]) =>
  z.object({
    text: z.string().min(1, { message: 'Message cannot be empty.' }),
    destination: z
      .string({ required_error: 'Please select a destination.'})
      .refine((val) => availableNodes.includes(Number(val)), {
        message: 'Invalid destination.',
      }),
  });

const replySchema = z.object({
  text: z.string().min(1, { message: 'Reply cannot be empty.' }),
});

interface MessageItemProps {
  message: Message;
  perspectiveNodeId: number;
}

function MessageItem({ message, perspectiveNodeId }: MessageItemProps) {
  const isSent = message.from === perspectiveNodeId;
  const alignClass = isSent ? 'items-end' : 'items-start';
  const bubbleClass = isSent
    ? 'bg-primary text-primary-foreground'
    : 'bg-muted';

  return (
    <div className={cn('flex flex-col gap-1', alignClass)}>
      <div
        className={cn('rounded-lg px-3 py-2 max-w-[80%] break-words', bubbleClass)}
      >
        <p className="text-sm">{message.text}</p>
      </div>
      <div className="text-xs text-muted-foreground px-1">
        {isSent ? (
          <span className="flex items-center gap-1">
            To Node {message.to} &bull;{' '}
            {formatDistanceToNow(message.timestamp, { addSuffix: true })}
            <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <ArrowDownLeft className="h-3 w-3 text-muted-foreground" />
            From Node {message.from} &bull;{' '}
            {formatDistanceToNow(message.timestamp, { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  );
}

interface NodeCardProps {
  nodeId: number;
}

export function NodeCard({ nodeId }: NodeCardProps) {
  const { nodes, sendMessage, cancelReply } = useNetwork();
  const nodeState = nodes.find((n) => n.id === nodeId);
  const otherNodes = nodes.filter((n) => n.id !== nodeId).map((n) => n.id);

  const isReplying = !!nodeState?.replyingTo;
  const formSchema = isReplying ? replySchema : createMessageSchema(otherNodes);

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isReplying ? { text: '' } : { text: '', destination: '' },
  });

  React.useEffect(() => {
    form.reset(isReplying ? { text: '' } : { text: '', destination: '' });
  }, [isReplying, form]);

  if (!nodeState) return null;

  const onSubmit = (data: FormValues) => {
    if (isReplying && nodeState.replyingTo) {
      sendMessage(nodeId, nodeState.replyingTo.from, data.text);
    } else if ('destination' in data && data.destination) {
      sendMessage(nodeId, Number(data.destination), data.text);
    }
    form.reset();
  };

  return (
    <Card className="flex flex-col h-[70vh] max-h-[800px] w-full">
      <CardHeader className="flex-row items-center gap-4 space-y-0 border-b">
        <Server className="w-8 h-8 text-primary shrink-0" />
        <div>
          <CardTitle className="font-headline">
            ZPR_Node <span className="font-code text-primary">{nodeId}</span>
          </CardTitle>
          <CardDescription>
            Status: {isReplying ? `Replying to Node ${nodeState.replyingTo?.from}` : 'Idle'}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex-grow overflow-hidden p-4">
        <ScrollArea className="h-full pr-4 -mr-4">
          <div className="space-y-4">
            {nodeState.messages.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center pt-8">
                No messages yet.
              </p>
            ) : (
              nodeState.messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  perspectiveNodeId={nodeId}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 pt-4 border-t">
        {isReplying && nodeState.replyingTo && (
          <div className="w-full bg-accent/10 p-2 rounded-md text-sm text-accent-foreground mb-2 flex justify-between items-center">
            <p className="truncate">
              Replying to: "{nodeState.replyingTo.text}"
            </p>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0"
              onClick={() => cancelReply(nodeId)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full space-y-3"
          >
            {!isReplying && (
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select destination node..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {otherNodes.map((id) => (
                          <SelectItem key={id} value={String(id)}>
                            {`ZPR_Node ${id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex gap-2">
                      <Input
                        placeholder={
                          isReplying
                            ? 'Type your reply...'
                            : 'Type your message...'
                        }
                        {...field}
                      />
                      <Button type="submit" size="icon" aria-label={isReplying ? 'Send Reply' : 'Send Message'}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardFooter>
    </Card>
  );
}
