import { Bot, Sparkles, Plus, X } from "lucide-react";
import { format } from "date-fns";
import type { ChatMessage } from "@/types";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface AIChatPanelProps {
  messages: ChatMessage[];
  loading: boolean;
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onClear: () => void;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
}

export function AIChatPanel({
  messages,
  loading,
  input,
  onInputChange,
  onSend,
  onClear,
  chatEndRef,
}: AIChatPanelProps) {
  return (
    <div className="w-[40%] flex flex-col border-l border-border bg-muted/30">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <div>
            <h3 className="font-semibold">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">
              Log interaction via chat
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-muted-foreground hover:text-foreground"
          >
            <Plus className="h-4 w-4 mr-1" />
            New Chat
          </Button>
          <button
            onClick={onClear}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-center text-muted-foreground">
            <p className="text-sm">
              Log interaction details here
              <br />
              (e.g., "Met Dr. Smith, discussed Product X
              <br />
              efficacy, positive sentiment, shared brochure")
              <br />
              or ask for help.
            </p>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              }`}
            >
              {message.role === "assistant" && (
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="h-4 w-4" />
                  {message.tool_used && (
                    <Badge
                      variant="secondary"
                      className="text-xs"
                    >
                      {message.tool_used === "log_interaction" && "Logged"}
                      {message.tool_used === "edit_interaction" && "Edited"}
                      {message.tool_used === "suggest_followups" &&
                        "Suggested"}
                      {message.tool_used === "summarize_interaction" &&
                        "Summarized"}
                      {message.tool_used === "analyze_sentiment" &&
                        "Sentiment"}
                    </Badge>
                  )}
                </div>
              )}
              <p className="text-sm">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {format(new Date(message.timestamp), "HH:mm")}
              </p>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Textarea
            rows={2}
            placeholder="Describe interaction..."
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                onSend();
              }
            }}
            disabled={loading}
            className="resize-none"
          />
          <Button
            onClick={onSend}
            disabled={loading || !input.trim()}
            className="self-end"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Log
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
