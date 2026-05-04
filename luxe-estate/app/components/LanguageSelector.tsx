"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "./LanguageProvider";
import { i18n, Locale } from "../../lib/i18n/config";

export default function LanguageSelector() {
  const { locale, setLocale } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (newLocale: Locale) => {
    setLocale(newLocale);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-nordic-dark hover:text-mosque transition-colors py-2 px-1 focus:outline-none"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="material-icons text-[18px]">language</span>
        <span className="text-sm font-medium flex items-center gap-1.5">
          <img src={i18n.localeNames[locale].flag} alt={locale} className="w-[18px] h-auto rounded-sm object-cover shadow-sm" />
          <span className="uppercase font-bold text-xs">{locale}</span>
        </span>
        <span className={`material-icons text-[16px] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-32 origin-top-right rounded-xl bg-white shadow-soft ring-1 ring-black/5 focus:outline-none z-50 overflow-hidden border border-nordic-dark/10">
          <div className="py-1">
            {i18n.locales.map((l) => (
              <button
                key={l}
                onClick={() => handleSelect(l)}
                className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex items-center ${
                  locale === l 
                    ? 'bg-mosque/5 text-mosque' 
                    : 'text-nordic-dark hover:bg-black/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img src={i18n.localeNames[l].flag} alt={l} className="w-[18px] h-auto rounded-sm object-cover shadow-sm" />
                  <span className={`uppercase font-bold text-xs ${locale === l ? 'text-mosque' : 'text-nordic-muted'}`}>{l}</span>
                  {locale === l && (
                    <span className="material-icons text-[16px] stroke-current stroke-2">check</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
