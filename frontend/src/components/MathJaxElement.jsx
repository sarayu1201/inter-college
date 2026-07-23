import React, { useEffect, useRef } from 'react';

/**
 * Normalizes backslashes, parses, cleans up redundant/broken math delimiters,
 * and wraps unwrapped math functions (like \frac, \sqrt, \times, etc.) in single dollar signs.
 */
export const cleanAndEnsureMathDelimiters = (text) => {
  if (!text) return "";
  
  let str = String(text);

  // 1. Normalize multiple backslashes (e.g. \\ or \\\\ -> \)
  str = str.replace(/\\+/g, '\\');

  // 2. Fix broken delimiters inside fraction and math syntax (e.g. \(\frac{\) or \(}{61})
  str = str.replace(/\\frac{\\\)/g, '\\frac{');
  str = str.replace(/\\\(\}{/g, '}{');
  str = str.replace(/\\text\{\s*of\s*\}\\\)/g, '\\text{ of }');
  str = str.replace(/\\\(\s*\\%/g, '\\%');
  str = str.replace(/\}{\\\)/g, '}{');
  str = str.replace(/\\\(\}/g, '}');
  str = str.replace(/\^\\\)/g, '^');

  // Merge adjacent math blocks that were split by non-alphabetic math connectors or "of"
  // E.g. \)\% \text{ of } \( -> \% \text{ of }
  str = str.replace(/\\\)\s*([^\)]*?)\s*\\\(/g, (match, p1) => {
    let cleaned = p1
      .replace(/\\text\s*\{\s*of\s*\}/g, '')
      .replace(/\\text\s*\{\s*is\s*\}/g, '')
      .replace(/\\frac/g, '')
      .replace(/\\div/g, '')
      .replace(/\\times/g, '')
      .replace(/\\sqrt/g, '')
      .replace(/\\left/g, '')
      .replace(/\\right/g, '')
      .replace(/\bof\b/g, '')
      .replace(/\bis\b/g, '');
      
    if (/[a-zA-Z]{2,}/.test(cleaned)) {
      return match;
    }
    return p1;
  });

  // Pull trailing math operators/symbols at the end of a math block inside it
  str = str.replace(/\\\)\s*([\^_\d\+\-\*\/%]+)/g, '$1\\)');

  // 3. Convert \( and \) to $
  str = str.replace(/\\\(/g, '$').replace(/\\\)/g, '$');
  // Convert \[ and \] to $$
  str = str.replace(/\\\[/g, '$$').replace(/\\\]/g, '$$');

  // 4. Clean up multiple consecutive dollar signs (like $$$$$$ -> $)
  str = str.replace(/\${3,}/g, '$');

  // 5. Split by '$' to process math vs non-math parts
  const parts = str.split('$');
  const processedParts = parts.map((part, idx) => {
    // Odd index means it is inside math delimiters ($...$), do not change it
    if (idx % 2 === 1) {
      return part;
    }

    // Even index is outside math delimiters. Replace newlines with <br /> for proper display
    let textWithBreaks = part.replace(/\n/g, '<br />');

    // Split by space to wrap isolated LaTeX commands or formulas
    const words = textWithBreaks.split(' ');
    const processedWords = words.map(word => {
      const cleanWord = word.trim();
      if (!cleanWord) return word;

      const hasBackslash = cleanWord.includes('\\');
      const hasCaret = cleanWord.includes('^');
      const hasUnderscoreMath = cleanWord.includes('_') && !/^[a-zA-Z]+_[a-zA-Z]+$/.test(cleanWord);
      
      if (hasBackslash || hasCaret || hasUnderscoreMath) {
        const punctuationMatch = cleanWord.match(/[,.;?)]+$/);
        const leadingPunctuationMatch = cleanWord.match(/^[(]+/);
        
        let mathPart = cleanWord;
        let leadingPunc = "";
        let trailingPunc = "";

        if (leadingPunctuationMatch) {
          leadingPunc = leadingPunctuationMatch[0];
          mathPart = mathPart.slice(leadingPunc.length);
        }
        
        if (punctuationMatch) {
          trailingPunc = punctuationMatch[0];
          mathPart = mathPart.slice(0, -trailingPunc.length);
        }

        if (mathPart && (mathPart.includes('\\') || mathPart.includes('^') || mathPart.includes('_'))) {
          return `${leadingPunc}$${mathPart}$${trailingPunc}`;
        }
      }
      return word;
    });

    return processedWords.join(' ');
  });

  return processedParts.join('$');
};

const MathJaxElement = React.memo(({ text }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (window.MathJax && window.MathJax.typesetPromise && containerRef.current) {
      // Typeset only this specific container for better performance
      window.MathJax.typesetPromise([containerRef.current]).catch(err => 
        console.warn('MathJax typesetting warning:', err)
      );
    }
  }, [text]);

  const cleanedText = cleanAndEnsureMathDelimiters(text);

  return (
    <span 
      ref={containerRef} 
      className="mathjax-process" 
      dangerouslySetInnerHTML={{ __html: cleanedText }} 
    />
  );
});

export default MathJaxElement;
