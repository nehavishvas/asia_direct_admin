import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAiChat } from '../../hooks/useAiChat';
import { FaRobot, FaArrowUp, FaStop, FaTimes, FaExpandAlt, FaCompressAlt, FaCopy, FaCheck } from 'react-icons/fa';
import './AiChatWidget.css';

const markdownComponents = {
  table: ({ node, ...props }) => (
    <div
      className="ai-table-wrap"
      style={{
        overflowX: 'auto',
        maxWidth: '100%',
        margin: '10px 0',
        borderRadius: '8px',
        border: '1px solid #263160',
      }}
    >
      <table
        style={{
          borderCollapse: 'collapse',
          width: 'max-content',
          minWidth: '100%',
          fontSize: '12.5px',
          backgroundColor: '#0e1430',
        }}
        {...props}
      />
    </div>
  ),
  thead: ({ node, ...props }) => (
    <thead style={{ backgroundColor: '#1b2245' }} {...props} />
  ),
  th: ({ node, ...props }) => (
    <th
      style={{
        borderBottom: '1px solid #2d3766',
        borderRight: '1px solid #263160',
        padding: '8px 12px',
        backgroundColor: '#1b2245',
        color: '#ffffff',
        fontWeight: 600,
        textAlign: 'left',
        whiteSpace: 'nowrap',
      }}
      {...props}
    />
  ),
  td: ({ node, ...props }) => (
    <td
      style={{
        borderBottom: '1px solid #1f2852',
        borderRight: '1px solid #1f2852',
        padding: '8px 12px',
        color: '#e5e7eb',
        textAlign: 'left',
        whiteSpace: 'nowrap',
        wordBreak: 'normal',
      }}
      {...props}
    />
  ),
};

// Custom structure renderer for freight, orders, invoices data
function renderRichCards(data) {
  if (!data) return null;
  
  // Freight details card
  const freightEntity = data.freight || data.freightOrder;
  if (freightEntity && typeof freightEntity === 'object' && Object.keys(freightEntity).length > 0) {
    const frt = freightEntity;
    return (
      <div className="ai-card-attachment">
        <div className="ai-card-header">
          <span>Freight Details</span>
          <span>{frt.freight_number || frt.number || frt.freightNumber || ''}</span>
        </div>
        <div className="ai-card-body">
          {frt.shipper && <div className="ai-card-row"><span className="ai-card-label">Shipper:</span><span className="ai-card-value">{frt.shipper}</span></div>}
          {frt.consignee && <div className="ai-card-row"><span className="ai-card-label">Consignee:</span><span className="ai-card-value">{frt.consignee}</span></div>}
          {frt.status && <div className="ai-card-row"><span className="ai-card-label">Status:</span><span className="ai-card-value">{frt.status}</span></div>}
          {frt.weight && <div className="ai-card-row"><span className="ai-card-label">Weight:</span><span className="ai-card-value">{frt.weight} kg</span></div>}
          {(frt.pol || frt.port_of_loading) && (
            <div className="ai-card-row">
              <span className="ai-card-label">POL:</span>
              <span className="ai-card-value">{frt.pol || frt.port_of_loading}</span>
            </div>
          )}
          {(frt.pod || frt.port_of_discharge) && (
            <div className="ai-card-row">
              <span className="ai-card-label">POD:</span>
              <span className="ai-card-value">{frt.pod || frt.port_of_discharge}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Orders details cards (supports singular `order` or array `orders`)
  const ordersList = Array.isArray(data.orders)
    ? data.orders
    : data.order && typeof data.order === 'object'
      ? [data.order]
      : [];
  if (ordersList.length > 0) {
    return ordersList.map((ord, idx) => (
      <div className="ai-card-attachment" key={idx}>
        <div className="ai-card-header">
          <span>Order Details</span>
          <span>{ord.order_number || ord.id || ''}</span>
        </div>
        <div className="ai-card-body">
          {ord.client_name && <div className="ai-card-row"><span className="ai-card-label">Client:</span><span className="ai-card-value">{ord.client_name}</span></div>}
          {ord.warehouse_status && <div className="ai-card-row"><span className="ai-card-label">Warehouse Status:</span><span className="ai-card-value">{ord.warehouse_status}</span></div>}
          {ord.product_description && <div className="ai-card-row"><span className="ai-card-label">Product:</span><span className="ai-card-value">{ord.product_description}</span></div>}
        </div>
      </div>
    ));
  }

  // Warehouse details card
  if (data.warehouse && typeof data.warehouse === 'object' && Object.keys(data.warehouse).length > 0) {
    const wh = data.warehouse;
    return (
      <div className="ai-card-attachment">
        <div className="ai-card-header">
          <span>Warehouse Details</span>
          <span>{wh.warehouse_number || wh.order_number || wh.id || ''}</span>
        </div>
        <div className="ai-card-body">
          {wh.warehouse_name && <div className="ai-card-row"><span className="ai-card-label">Warehouse:</span><span className="ai-card-value">{wh.warehouse_name}</span></div>}
          {wh.status && <div className="ai-card-row"><span className="ai-card-label">Status:</span><span className="ai-card-value">{wh.status}</span></div>}
        </div>
      </div>
    );
  }

  // Invoices details cards (supports singular `invoice` or array `invoices`)
  const invoicesList = Array.isArray(data.invoices)
    ? data.invoices
    : data.invoice && typeof data.invoice === 'object'
      ? [data.invoice]
      : [];
  if (invoicesList.length > 0) {
    return invoicesList.map((inv, idx) => (
      <div className="ai-card-attachment" key={idx}>
        <div className="ai-card-header">
          <span>Invoice Details</span>
          <span>{inv.invoice_number || inv.id || ''}</span>
        </div>
        <div className="ai-card-body">
          {inv.amount && <div className="ai-card-row"><span className="ai-card-label">Amount:</span><span className="ai-card-value">{inv.amount}</span></div>}
          {inv.due_date && <div className="ai-card-row"><span className="ai-card-label">Due Date:</span><span className="ai-card-value">{inv.due_date}</span></div>}
          {inv.status && <div className="ai-card-row"><span className="ai-card-label">Status:</span><span className="ai-card-value">{inv.status}</span></div>}
        </div>
      </div>
    ));
  }

  return null;
}

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [input, setInput] = useState('');
  const [showShortcutsMenu, setShowShortcutsMenu] = useState(false);
  
  // Load auth user from local storage
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const checkUser = () => {
      try {
        const stored = localStorage.getItem("data123");
        if (stored) {
          const parsed = JSON.parse(stored);
          setUserId(parsed?.id || null);
          setUserRole(parsed?.user_type || 'User');
          setUserName(parsed?.name || '');
        } else {
          setUserId(null);
        }
      } catch (err) {
        console.error('Error loading current user details:', err);
      }
    };
    checkUser();
    // Watch localstorage for logout/login triggers
    window.addEventListener('storage', checkUser);
    return () => window.removeEventListener('storage', checkUser);
  }, []);

  const { user, topics, messages, loading, statusText, aiStatus, booting, send, stop, newChat } = useAiChat({
    userId,
  });

  const messagesEndRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const initialElemPos = useRef({ x: 0, y: 0 });

  const [position, setPosition] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_fab_pos');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, loading, booting, open]);

  if (!userId) {
    return null; // Don't show the widget on login or unauthenticated screens
  }

  const handleSend = () => {
    if (input.trim()) {
      send(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePointerDown = (e) => {
    isDraggingRef.current = false;
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    const rect = e.currentTarget.getBoundingClientRect();
    initialElemPos.current = { x: rect.left, y: rect.top };

    const handlePointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - dragStartPos.current.x;
      const dy = moveEvent.clientY - dragStartPos.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        isDraggingRef.current = true;
      }
      const newX = Math.max(10, Math.min(window.innerWidth - 65, initialElemPos.current.x + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - 65, initialElemPos.current.y + dy));
      setPosition({ x: newX, y: newY });
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      if (isDraggingRef.current) {
        setPosition((pos) => {
          if (pos) {
            try {
              localStorage.setItem('ai_fab_pos', JSON.stringify(pos));
            } catch {}
          }
          return pos;
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const activeName = user?.name || userName || 'User';

  if (!open) {
    const fabStyle = position
      ? { left: `${position.x}px`, top: `${position.y}px`, bottom: 'auto', right: 'auto' }
      : { bottom: '18px', right: '18px' };

    return (
      <div className="ai-fab-container" style={fabStyle}>
        <button
          type="button"
          className="ai-fab"
          onPointerDown={handlePointerDown}
          onClick={(e) => {
            if (!isDraggingRef.current) {
              setOpen(true);
            }
          }}
          title="Drag to move or click to open Workspace AI"
          aria-label="Open Workspace AI Chat"
        >
          <FaRobot />
        </button>
      </div>
    );
  }

  // Determine extra topics for "More shortcuts" card count
  const displayedTopics = topics.slice(0, 4);
  const remainingShortcuts = topics.length > 4 ? topics.length - 4 : 0;

  return (
    <div className={`ai-panel ${expanded ? 'expanded' : ''}`}>
      {/* Header */}
      <header>
        <div className="ai-header-left">
          <div className="ai-avatar">
            <FaRobot />
          </div>
          <div className="ai-title-group">
            <strong>Workspace AI</strong>
            <span className="ai-status">
              {aiStatus?.claude?.available
                ? 'Online · Claude AI ready'
                : 'Online · AI ready'}
            </span>
          </div>
        </div>
        <div className="ai-header-right">
          <button type="button" className="ai-btn-new-chat" onClick={newChat}>
            New chat
          </button>
          <button
            type="button"
            className="ai-btn-close"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Compact view' : 'Expand view'}
            aria-label={expanded ? 'Compact view' : 'Expand view'}
          >
            {expanded ? <FaCompressAlt size={13} /> : <FaExpandAlt size={13} />}
          </button>
          <button type="button" className="ai-btn-close" onClick={() => setOpen(false)} aria-label="Close Chat">
            <FaTimes />
          </button>
        </div>
      </header>

      {/* Identity Sub-bar */}
      <div className="ai-user-identity">
        <span className="ai-user-role-label">
          {user?.roleLabel || userRole}: {user?.name || activeName}
        </span>
      </div>

      {/* Messages / Welcome View */}
      <div className="ai-messages-container">
        {booting && (
          <div className="ai-loading-dots" style={{ margin: 'auto' }}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}

        {!booting && messages.length === 0 && (
          <div className="ai-welcome-card">
            <h2 className="ai-welcome-title">{getGreeting()}, {activeName}</h2>
            <p className="ai-welcome-subtitle">
              Can I help you with freights, orders, warehouse, clients, suppliers, staff, Client KPI, collection, invoices, or more?
            </p>
            
            {topics.length > 0 && (
              <div className="ai-shortcuts-section">
                <span className="ai-shortcuts-title">Try a prompt</span>
                <div className="ai-shortcuts-grid">
                  {displayedTopics.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`ai-shortcut-card ${idx === 2 ? 'highlighted' : ''}`}
                      onClick={() => {
                        if (t.prompt || t.title) {
                          send(t.prompt || t.title);
                        }
                      }}
                    >
                      <strong>{t.title}</strong>
                      <span>{t.desc || 'Ask for details'}</span>
                    </button>
                  ))}
                  {remainingShortcuts > 0 && (
                    <button
                      type="button"
                      className="ai-shortcut-card"
                      onClick={() => {
                        // Click to show next topic from rest of list
                        const nextTopic = topics[4];
                        if (nextTopic && (nextTopic.prompt || nextTopic.title)) {
                          send(nextTopic.prompt || nextTopic.title);
                        }
                      }}
                    >
                      <strong>More shortcuts</strong>
                      <span>{remainingShortcuts} more options</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {!booting && messages
          .filter((m) => m.streaming || (m.content && m.content.trim()) || m.data)
          .map((m, i) => (
          <div key={m.id || i} className={`ai-bubble-row ${m.role}`}>
            <div className="ai-bubble">
              {m.role === 'assistant' && (
                <div className="ai-assistant-meta">
                  <span className="ai-assistant-badge">
                    <FaRobot size={12} /> Workspace AI
                  </span>
                  {!m.streaming && m.content && (
                    <button
                      type="button"
                      className="ai-copy-btn"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.content);
                        setCopiedIdx(i);
                        setTimeout(() => setCopiedIdx(null), 1500);
                      }}
                    >
                      {copiedIdx === i ? <><FaCheck size={10} /> Copied</> : <><FaCopy size={10} /> Copy</>}
                    </button>
                  )}
                </div>
              )}
              {m.streaming && !m.content ? (
                <div>
                  {statusText ? (
                    <div style={{ fontSize: '12.5px', color: '#93c5fd', marginBottom: '6px' }}>
                      {statusText}
                    </div>
                  ) : null}
                  <div className="ai-loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              ) : (
                <>
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {m.content || ''}
                  </ReactMarkdown>
                  {m.streaming && <span className="ai-stream-cursor" />}
                </>
              )}
              {m.data && renderRichCards(m.data)}
            </div>
          </div>
        ))}

        {loading && !messages.some((m) => m.streaming) && (
          <div className="ai-bubble-row assistant">
            <div className="ai-bubble">
              {statusText ? (
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>
                  {statusText}
                </div>
              ) : null}
              <div className="ai-loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer (Footer) */}
      <footer>
        {showShortcutsMenu && topics.length > 0 && (
          <div className="ai-shortcuts-overlay">
            <div className="ai-shortcuts-overlay-header">
              <span>ALL SHORTCUTS</span>
              <button
                type="button"
                onClick={() => setShowShortcutsMenu(false)}
                aria-label="Close shortcuts"
              >
                <FaTimes />
              </button>
            </div>
            <div className="ai-shortcuts-overlay-list">
              {topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="ai-shortcuts-overlay-item"
                  onClick={() => {
                    if (t.prompt || t.title) {
                      send(t.prompt || t.title);
                    }
                    setShowShortcutsMenu(false);
                  }}
                >
                  <strong>{t.title}</strong>
                  <span>{t.desc || 'Ask for details'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ai-composer-container">
          <textarea
            className="ai-composer-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="How can Workspace AI help you today?"
          />
          <div className="ai-composer-bottom-row">
            <button
              type="button"
              className="ai-btn-shortcuts"
              onClick={() => setShowShortcutsMenu(!showShortcutsMenu)}
            >
              Shortcuts
            </button>
            <div className="ai-send-group">
              <span className="ai-brand-text">Workspace AI</span>
              {loading ? (
                <button
                  type="button"
                  className="ai-btn-send"
                  onClick={stop}
                  title="Stop generating"
                  aria-label="Stop generating"
                >
                  <FaStop size={12} />
                </button>
              ) : (
                <button
                  type="button"
                  className="ai-btn-send"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <FaArrowUp />
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="ai-disclaimer">
          AI can make mistakes. Check freight, order, and invoice details before acting.
        </div>
      </footer>
    </div>
  );
}
