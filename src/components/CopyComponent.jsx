import { useState } from 'react';

export default function CopyComponent({ children, textToCopy, className = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    const content = textToCopy || e.currentTarget.innerText;

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <span 
      onClick={handleCopy} 
      className={`copy-wrapper ${className}`}
      style={{ position: 'relative', cursor: 'pointer', display: 'inline-block' }}
    >
      {children}
      
      {copied && (
        <span 
          className="copy-tooltip"
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '6px',
            backgroundColor: '#333',
            color: '#fff',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 10
          }}
        >
          Copied!
        </span>
      )}
    </span>
  );
}