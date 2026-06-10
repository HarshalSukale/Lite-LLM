import React from 'react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, Clock, Cpu, DollarSign, ArrowLeftRight } from 'lucide-react'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import ProviderBadge from '../providers/ProviderBadge'
import { formatRelativeTime, formatLatency, formatTokenCount, formatCost } from '../../utils/formatters'

/**
 * MessageBubble — renders a single chat message (user or assistant).
 *
 * User messages: right-aligned with indigo gradient.
 * Assistant messages: left-aligned with markdown rendering, code blocks, metadata.
 */
export default function MessageBubble({ message }) {
  const { copy, copied } = useCopyToClipboard()
  const isUser = message.role === 'user'

  return (
    <div className={`flex items-start gap-3 px-4 py-3 animate-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
        isUser
          ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white font-bold'
          : 'bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600/50'
      }`}>
        {isUser ? 'U' : '🤖'}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-sm'
            : 'bg-slate-800/60 border border-slate-700/50 text-slate-200 rounded-tl-sm'
        }`}>
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="prose-chat text-sm">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '')
                    const codeString = String(children).replace(/\n$/, '')

                    if (!inline && match) {
                      return (
                        <div className="relative my-3 rounded-lg overflow-hidden border border-slate-600/30">
                          {/* Language label + copy */}
                          <div className="flex items-center justify-between bg-slate-900/80 px-3 py-1.5 border-b border-slate-700/50">
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                              {match[1]}
                            </span>
                            <CopyCodeButton text={codeString} />
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              padding: '1rem',
                              background: 'rgba(15, 23, 42, 0.6)',
                              fontSize: '0.8rem',
                              lineHeight: '1.5',
                            }}
                            {...props}
                          >
                            {codeString}
                          </SyntaxHighlighter>
                        </div>
                      )
                    }
                    // Inline code
                    return (
                      <code className="bg-slate-700/60 text-indigo-300 px-1.5 py-0.5 rounded text-xs" {...props}>
                        {children}
                      </code>
                    )
                  },
                  p({ children }) {
                    return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
                  },
                  ul({ children }) {
                    return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
                  },
                  ol({ children }) {
                    return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>
                  },
                  h1({ children }) { return <h1 className="text-lg font-bold mt-3 mb-1">{children}</h1> },
                  h2({ children }) { return <h2 className="text-base font-bold mt-3 mb-1">{children}</h2> },
                  h3({ children }) { return <h3 className="text-sm font-bold mt-2 mb-1">{children}</h3> },
                  blockquote({ children }) {
                    return (
                      <blockquote className="border-l-2 border-indigo-500/50 pl-3 my-2 text-slate-400 italic">
                        {children}
                      </blockquote>
                    )
                  },
                  a({ href, children }) {
                    return (
                      <a href={href} target="_blank" rel="noopener noreferrer"
                         className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
                        {children}
                      </a>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Metadata footer for assistant messages */}
        {!isUser && (
          <div className="flex items-center gap-3 mt-1.5 px-1 flex-wrap">
            {message.provider && (
              <ProviderBadge provider={message.provider} model={message.model} showModel />
            )}
            {message.latency > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-600">
                <Clock className="h-3 w-3" />
                {formatLatency(message.latency)}
              </span>
            )}
            {message.total_tokens > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-600">
                <Cpu className="h-3 w-3" />
                {formatTokenCount(message.total_tokens)}
              </span>
            )}
            {message.cost > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-600">
                <DollarSign className="h-3 w-3" />
                {formatCost(message.cost)}
              </span>
            )}
            {message.fallback?.used && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-500/70">
                <ArrowLeftRight className="h-3 w-3" />
                fallback from {message.fallback.original_provider}
              </span>
            )}
            {/* Copy entire response */}
            <button
              onClick={() => copy(message.content)}
              className="inline-flex items-center gap-1 text-[10px] text-slate-600 hover:text-slate-400 transition-colors"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <span className="text-[10px] text-slate-700">
              {formatRelativeTime(message.created_at)}
            </span>
          </div>
        )}

        {/* Timestamp for user messages */}
        {isUser && (
          <div className="flex justify-end mt-1 px-1">
            <span className="text-[10px] text-slate-700">
              {formatRelativeTime(message.created_at)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}


/**
 * CopyCodeButton — small copy button for code blocks.
 */
function CopyCodeButton({ text }) {
  const { copy, copied } = useCopyToClipboard()
  return (
    <button
      onClick={() => copy(text)}
      className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}
