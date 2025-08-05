'use client';

import type { ReactNode } from 'react';
import React, { createContext, useContext, useState, useCallback } from 'react';

// Interfaces
export interface Message {
  id: string;
  text: string;
  from: number;
  to: number;
  timestamp: Date;
}

export interface NodeState {
  id: number;
  messages: Message[];
  replyingTo?: Message;
}

interface NetworkContextType {
  nodes: NodeState[];
  sendMessage: (fromNodeId: number, toNodeId: number, text: string) => void;
  cancelReply: (nodeId: number) => void;
}

// Initial State
const INITIAL_NODES = [1, 2, 3];
const initialNodesState: NodeState[] = INITIAL_NODES.map((id) => ({
  id,
  messages: [],
}));

// Context
const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

// Provider
export function NetworkProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<NodeState[]>(initialNodesState);

  const sendMessage = useCallback((fromNodeId: number, toNodeId: number, text: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}-${Math.random()}`,
      text,
      from: fromNodeId,
      to: toNodeId,
      timestamp: new Date(),
    };

    setNodes((currentNodes) => {
      let tempNodes = [...currentNodes];

      // Step 1: Clear replyingTo state on the sender node.
      tempNodes = tempNodes.map((node) => {
        if (node.id === fromNodeId) {
          return { ...node, replyingTo: undefined };
        }
        return node;
      });

      // Step 2: Add the new message to both the sender and receiver.
      tempNodes = tempNodes.map((node) => {
        if (node.id === fromNodeId || node.id === toNodeId) {
          return { ...node, messages: [...node.messages, newMessage] };
        }
        return node;
      });
      
      // Step 3: Set the receiver node into "reply mode".
      tempNodes = tempNodes.map((node) => {
        if (node.id === toNodeId) {
          return { ...node, replyingTo: newMessage };
        }
        return node;
      });

      return tempNodes;
    });
  }, []);

  const cancelReply = useCallback((nodeId: number) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeId ? { ...node, replyingTo: undefined } : node
      )
    );
  }, []);

  const value = { nodes, sendMessage, cancelReply };

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
}

// Hook
export function useNetwork() {
  const context = useContext(NetworkContext);
  if (context === undefined) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
}
