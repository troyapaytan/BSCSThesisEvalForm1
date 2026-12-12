import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { translations, type Lang } from '../locales/translations';
import './SignaturePad.css';

export interface SignaturePadRef {
  getDataURL: () => string | null;
  isEmpty: () => boolean;
  clear: () => void;
}

interface SignaturePadProps {
  lang: Lang;
  onChange?: (hasSignature: boolean) => void;
}

const SignaturePad = forwardRef<SignaturePadRef, SignaturePadProps>(({ lang, onChange }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hasSignatureRef = useRef(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  const t = translations[lang];

  const getCanvasContext = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    return { canvas, ctx };
  }, []);

  const clearCanvas = useCallback(() => {
    const result = getCanvasContext();
    if (!result) return;
    const { canvas, ctx } = result;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    hasSignatureRef.current = false;
    setHasSignature(false);
    onChange?.(false);
  }, [getCanvasContext, onChange]);

  useImperativeHandle(
    ref,
    () => ({
      getDataURL: () => {
        if (!hasSignatureRef.current || !canvasRef.current) return null;
        return canvasRef.current.toDataURL('image/png');
      },
      isEmpty: () => !hasSignatureRef.current,
      clear: clearCanvas,
    }),
    [clearCanvas],
  );

  // Preserve drawn strokes across viewport resizes (e.g., mobile address bar hide/show)
  const resizeCanvas = useCallback(() => {
    const result = getCanvasContext();
    if (!result) return;
    const { canvas, ctx } = result;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);

    if (canvas.width === targetW && canvas.height === targetH) return;

    let snapshot: string | null = null;
    if (hasSignatureRef.current && canvas.width > 0 && canvas.height > 0) {
      snapshot = canvas.toDataURL('image/png');
    }

    canvas.width = targetW;
    canvas.height = targetH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (snapshot) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = snapshot;
    }
  }, [getCanvasContext]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  const getPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const result = getCanvasContext();
    if (!result) return;
    const { ctx } = result;
    const pos = getPosition(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const result = getCanvasContext();
    if (!result) return;
    const { ctx } = result;
    const pos = getPosition(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    if (!hasSignatureRef.current) {
      hasSignatureRef.current = true;
      setHasSignature(true);
      onChange?.(true);
    }
  };

  const stopDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(false);
  };

  return (
    <div className="signature-pad-wrapper">
      <canvas
        ref={canvasRef}
        className="signature-canvas"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      {!hasSignature && (
        <div className="signature-placeholder">{t.signaturePlaceholder}</div>
      )}
      <div className="signature-pad-actions">
        <button
          type="button"
          className="signature-clear-btn"
          onClick={clearCanvas}
          disabled={!hasSignature}
        >
          {t.signatureClear}
        </button>
      </div>
    </div>
  );
});

SignaturePad.displayName = 'SignaturePad';

export default SignaturePad;
