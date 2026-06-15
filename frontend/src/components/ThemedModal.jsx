import { createPortal } from 'react-dom';
import { X, AlertTriangle, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export default function ThemedModal({
  show,
  title,
  description,
  showInput = false,
  inputValue = '',
  onInputChange,
  inputPlaceholder = 'Enter administrative reason...',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = '#ff3b30', // Default red
  showCancel = true,
  onConfirm,
  onCancel,
  icon: Icon
}) {
  if (!show) return null;

  // Render modal using createPortal to attach to document.body
  return createPortal(
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.85)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      backdropFilter: 'blur(8px)'
    }}>
      <div style={{
        background: '#0c0c14',
        border: `1px solid ${confirmColor}40`,
        borderRadius: '20px',
        padding: '2rem',
        maxWidth: '440px',
        width: '90%',
        boxShadow: `0 24px 80px rgba(0,0,0,0.8), 0 0 50px ${confirmColor}15`,
        animation: 'fadeIn 0.25s ease forwards'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: `${confirmColor}15`,
            border: `1px solid ${confirmColor}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            {Icon ? <Icon size={24} color={confirmColor} /> : <AlertTriangle size={24} color={confirmColor} />}
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontWeight: 700, color: 'white', fontSize: '1.1rem', lineHeight: '1.4' }}>
              {title}
            </h3>
          </div>
          <button onClick={onCancel} style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'white'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <p style={{
          color: 'rgba(255,255,255,0.7)',
          fontSize: '0.875rem',
          lineHeight: 1.5,
          marginBottom: '1.5rem',
          whiteSpace: 'pre-line'
        }}>
          {description}
        </p>

        {/* Optional Input prompt replacement */}
        {showInput && (
          <div style={{ marginBottom: '1.5rem' }}>
            <textarea
              value={inputValue}
              onChange={e => onInputChange(e.target.value)}
              placeholder={inputPlaceholder}
              style={{
                width: '100%',
                minHeight: '80px',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                color: 'white',
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'none',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = confirmColor}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>
        )}

        {/* Footer Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          {showCancel && (
            <button onClick={onCancel} style={{
              flex: 1,
              padding: '0.75rem',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              color: 'rgba(255,255,255,0.6)',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.875rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
            >
              {cancelText}
            </button>
          )}
          <button onClick={onConfirm} style={{
            flex: 1,
            padding: '0.75rem',
            background: `${confirmColor}15`,
            border: `1px solid ${confirmColor}40`,
            borderRadius: '10px',
            color: confirmColor,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.875rem',
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = `${confirmColor}25`; }}
          onMouseLeave={e => { e.currentTarget.style.background = `${confirmColor}15`; }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
