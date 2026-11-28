// Theme management utilities
export const applyTheme = (theme) => {
  const root = document.documentElement;
  
  // Apply CSS custom properties
  if (theme.primaryBg) root.style.setProperty('--primary-bg', theme.primaryBg);
  if (theme.secondaryBg) root.style.setProperty('--secondary-bg', theme.secondaryBg);
  if (theme.textPrimary) root.style.setProperty('--text-primary', theme.textPrimary);
  if (theme.textSecondary) root.style.setProperty('--text-secondary', theme.textSecondary);
  if (theme.textTertiary) root.style.setProperty('--text-tertiary', theme.textTertiary);
  if (theme.textQuaternary) root.style.setProperty('--text-quaternary', theme.textQuaternary);
  if (theme.textDisabled) root.style.setProperty('--text-disabled', theme.textDisabled);
  if (theme.textDark) root.style.setProperty('--text-dark', theme.textDark);
  if (theme.textDarker) root.style.setProperty('--text-darker', theme.textDarker);
  if (theme.textLight) root.style.setProperty('--text-light', theme.textLight);
  if (theme.buttonBg) root.style.setProperty('--button-bg', theme.buttonBg);
  if (theme.buttonBorder) root.style.setProperty('--button-border', theme.buttonBorder);
  if (theme.buttonShadow) root.style.setProperty('--button-shadow', theme.buttonShadow);
  if (theme.buttonDisabledBg) root.style.setProperty('--button-disabled-bg', theme.buttonDisabledBg);
  if (theme.buttonDisabledBorder) root.style.setProperty('--button-disabled-border', theme.buttonDisabledBorder);
  if (theme.borderPrimary) root.style.setProperty('--border-primary', theme.borderPrimary);
  if (theme.borderSecondary) root.style.setProperty('--border-secondary', theme.borderSecondary);
  if (theme.borderDisabled) root.style.setProperty('--border-disabled', theme.borderDisabled);
  if (theme.shadowPrimary) root.style.setProperty('--shadow-primary', theme.shadowPrimary);
  if (theme.shadowLight) root.style.setProperty('--shadow-light', theme.shadowLight);
  if (theme.accentColor) root.style.setProperty('--accent-color', theme.accentColor);
  if (theme.specialGlow) root.style.setProperty('--special-glow', theme.specialGlow);
  if (theme.successColor) root.style.setProperty('--success-color', theme.successColor);
  if (theme.successText) root.style.setProperty('--success-text', theme.successText);
  if (theme.errorColor) root.style.setProperty('--error-color', theme.errorColor);
  if (theme.errorText) root.style.setProperty('--error-text', theme.errorText);
  if (theme.warningBg) root.style.setProperty('--warning-bg', theme.warningBg);
  if (theme.warningLight) root.style.setProperty('--warning-light', theme.warningLight);
  if (theme.neutralLight) root.style.setProperty('--neutral-light', theme.neutralLight);
  if (theme.neutralSuccess) root.style.setProperty('--neutral-success', theme.neutralSuccess);
  if (theme.infoBg) root.style.setProperty('--info-bg', theme.infoBg);
  if (theme.infoBorder) root.style.setProperty('--info-border', theme.infoBorder);
  if (theme.infoText) root.style.setProperty('--info-text', theme.infoText);
  if (theme.white) root.style.setProperty('--white', theme.white);
  if (theme.whiteSecondary) root.style.setProperty('--white-secondary', theme.whiteSecondary);
  if (theme.whiteTertiary) root.style.setProperty('--white-tertiary', theme.whiteTertiary);
  if (theme.whiteQuaternary) root.style.setProperty('--white-quaternary', theme.whiteQuaternary);
  if (theme.whiteQuinary) root.style.setProperty('--white-quinary', theme.whiteQuinary);
  if (theme.scrollbarThumb) root.style.setProperty('--scrollbar-thumb', theme.scrollbarThumb);
  if (theme.scrollbarThumbHover) root.style.setProperty('--scrollbar-thumb-hover', theme.scrollbarThumbHover);
  if (theme.toastClose) root.style.setProperty('--toast-close', theme.toastClose);
  if (theme.toastCloseHover) root.style.setProperty('--toast-close-hover', theme.toastCloseHover);
  if (theme.inputInvalid) root.style.setProperty('--input-invalid', theme.inputInvalid);
  if (theme.blackboardBg) root.style.setProperty('--blackboard-bg', theme.blackboardBg);
  if (theme.blackboardBorder) root.style.setProperty('--blackboard-border', theme.blackboardBorder);
  if (theme.blackboardBorderDark) root.style.setProperty('--blackboard-border-dark', theme.blackboardBorderDark);
  if (theme.chalkText) root.style.setProperty('--chalk-text', theme.chalkText);
  if (theme.chalkAnswer) root.style.setProperty('--chalk-answer', theme.chalkAnswer);
  if (theme.chalkHighlight) root.style.setProperty('--chalk-highlight', theme.chalkHighlight);
  if (theme.pedestalBg) root.style.setProperty('--pedestal-bg', theme.pedestalBg);
  if (theme.pedestalBorder) root.style.setProperty('--pedestal-border', theme.pedestalBorder);
  if (theme.pedestalBorderDark) root.style.setProperty('--pedestal-border-dark', theme.pedestalBorderDark);
  if (theme.pedestalText) root.style.setProperty('--pedestal-text', theme.pedestalText);
  if (theme.pedestalHighlight) root.style.setProperty('--pedestal-highlight', theme.pedestalHighlight);
};

export const applyFont = (fontKey) => {
  const fonts = {
    nunito: "Nunito, Tahoma, Geneva, Verdana, sans-serif",
    arial: "Arial, sans-serif",
    georgia: "Georgia, serif",
    courier: "Courier New, monospace",
    comic: "Comic Sans MS, cursive",
    times: "Times New Roman, serif",
    verdana: "Verdana, sans-serif",
    roboto: "Roboto, Arial, sans-serif"
  };
  
  const fontFamily = fonts[fontKey] || fonts.nunito;
  document.documentElement.style.setProperty('--font-family', fontFamily);
  
  // Also update the body font-family for immediate effect
  document.body.style.fontFamily = fontFamily;
};

export const saveThemeToLocalStorage = (themeKey, themeData) => {
  localStorage.setItem('tutorboard-theme', JSON.stringify({
    key: themeKey,
    data: themeData,
    timestamp: Date.now()
  }));
};

export const saveFontToLocalStorage = (fontKey) => {
  localStorage.setItem('tutorboard-font', fontKey);
};

export const loadThemeFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem('tutorboard-theme');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        key: parsed.key,
        data: parsed.data
      };
    }
  } catch (error) {
    console.error('Error loading theme from localStorage:', error);
  }
  return null;
};

export const loadFontFromLocalStorage = () => {
  try {
    return localStorage.getItem('tutorboard-font') || 'nunito';
  } catch (error) {
    console.error('Error loading font from localStorage:', error);
    return 'nunito';
  }
};

export const saveButtonVisibilityToLocalStorage = (buttonsVisible) => {
  localStorage.setItem('tutorboard-buttons-visible', JSON.stringify(buttonsVisible));
};

export const loadButtonVisibilityFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem('tutorboard-buttons-visible');
    if (saved !== null) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Error loading button visibility from localStorage:', error);
  }
  return true; // Default to buttons visible (highkey)
};
