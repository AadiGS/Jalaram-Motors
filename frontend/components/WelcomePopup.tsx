'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

const SESSION_KEY = 'welcome_popup_shown';
const INIT_CHECK_KEY = 'welcome_init_checked';

export default function WelcomePopup() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [confettiTriggered, setConfettiTriggered] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Only check for hard refresh on the very first initialization
    if (typeof window !== 'undefined') {
      const alreadyChecked = sessionStorage.getItem(INIT_CHECK_KEY);
      
      if (!alreadyChecked) {
        // First time checking in this session
        sessionStorage.setItem(INIT_CHECK_KEY, 'true');
        
        const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        if (navigationEntries.length > 0) {
          const navigationType = navigationEntries[0].type;
          // If it's a reload (F5/Ctrl+R), clear the popup shown flag
          if (navigationType === 'reload') {
            sessionStorage.removeItem(SESSION_KEY);
            console.log('Hard refresh detected - Welcome popup will show');
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      checkAndShowPopup();
    }
  }, [mounted]);

  const checkAndShowPopup = async () => {
    // Check if already shown in this session
    const hasShown = sessionStorage.getItem(SESSION_KEY);
    if (hasShown) {
      console.log('Welcome popup already shown this session');
      return;
    }

    try {
      // Fetch settings
      const response = await axios.get(`${getApiUrl()}/settings`);
      const settings = response.data.data;

      if (settings?.enable_welcome_popup && settings?.welcome_popup_image_url) {
        setImageUrl(settings.welcome_popup_image_url);
        setIsEnabled(true);
        setIsOpen(true);
        
        // Mark as shown for this session
        sessionStorage.setItem(SESSION_KEY, 'true');
        
        // Trigger confetti after a short delay
        setTimeout(() => {
          triggerConfetti();
        }, 300);
      }
    } catch (error) {
      console.error('Failed to load welcome popup settings:', error);
    }
  };

  const triggerConfetti = () => {
    if (confettiTriggered) return;
    setConfettiTriggered(true);

    // Multiple confetti bursts
    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    // Center burst
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: colors
      });
    }, 200);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!mounted || !isEnabled || !isOpen || !imageUrl) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative max-w-2xl w-full bg-white rounded-lg shadow-2xl overflow-hidden animate-scale-in">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
          aria-label="Close popup"
        >
          <X className="h-6 w-6 text-gray-600" />
        </button>

        {/* Popup Image */}
        <div className="relative">
          <img
            src={`${getBaseUrl()}${imageUrl}`}
            alt="Welcome"
            className="w-full h-auto max-h-[80vh] object-contain"
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

