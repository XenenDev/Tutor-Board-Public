import { useState, useEffect } from 'react';
import './App.css';
import {
    applyTheme,
    applyFont,
    saveThemeToLocalStorage,
    saveFontToLocalStorage,
    loadThemeFromLocalStorage,
    loadFontFromLocalStorage,
    saveButtonVisibilityToLocalStorage,
    loadButtonVisibilityFromLocalStorage
} from './utils/themeUtils.js';

const ThemeSelector = ({ onButtonsVisibilityChange }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [customThemeJson, setCustomThemeJson] = useState('');
    const [customThemeData, setCustomThemeData] = useState({});
    const [customThemeName, setCustomThemeName] = useState('');
    const [jsonError, setJsonError] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);

    // Move theme control state from App.jsx to here
    const [buttonsVisible, setButtonsVisible] = useState(true);
    const [currentThemeKey, setCurrentThemeKey] = useState('original');
    const [currentFont, setCurrentFont] = useState('nunito');

    // Initialize CSS variables and load saved preferences (moved from App.jsx)
    useEffect(() => {
        // Load saved theme
        const savedTheme = loadThemeFromLocalStorage();
        if (savedTheme) {
            setCurrentThemeKey(savedTheme.key);
            applyTheme(savedTheme.data);
        }

        // Load saved font
        const savedFont = loadFontFromLocalStorage();
        setCurrentFont(savedFont);
        applyFont(savedFont);

        // Load saved button visibility
        const savedButtonVisibility = loadButtonVisibilityFromLocalStorage();
        setButtonsVisible(savedButtonVisibility);
        // Notify App.jsx about initial button visibility state
        onButtonsVisibilityChange(savedButtonVisibility);
    }, [onButtonsVisibilityChange]);

    // Predefined theme options
    const themes = {
        original: {
            name: "Original (Wafer)",
            primaryBg: "#faf9f5",
            secondaryBg: "beige",
            textPrimary: "black",
            textSecondary: "#666",
            textTertiary: "#555",
            textQuaternary: "#777",
            textDisabled: "#a5a5af",
            textDark: "#333",
            textDarker: "#333333",
            textLight: "#999",
            buttonBg: "#faf9f5",
            buttonBorder: "black",
            buttonShadow: "black",
            buttonDisabledBg: "#a5a5af",
            buttonDisabledBorder: "grey",
            borderPrimary: "black",
            borderSecondary: "#ddd",
            borderDisabled: "grey",
            shadowPrimary: "rgba(0, 0, 0, 0.3)",
            shadowLight: "rgba(0, 0, 0, 0.5)",
            accentColor: "#d90000",
            specialGlow: "#c0c0c0",
            successColor: "#94ff94",
            successText: "green",
            errorColor: "#ffadad",
            errorText: "red",
            warningBg: "#fff3e0",
            warningLight: "#ffebee",
            neutralLight: "#e8e8e8",
            neutralSuccess: "#e8f5e8",
            infoBg: "#e8f4f8",
            infoBorder: "#4a90a4",
            infoText: "#2c5f72",
            white: "#ffffff",
            whiteSecondary: "#f8f8f8",
            whiteTertiary: "#e8e8e8",
            whiteQuaternary: "#f0f8ff",
            whiteQuinary: "#f5f5f5",
            scrollbarThumb: "#c2c2c2",
            scrollbarThumbHover: "#929292",
            toastClose: "rgba(0, 0, 0, 0.5)",
            toastCloseHover: "rgba(0, 0, 0, 0.8)",
            inputInvalid: "#ffadad",
            blackboardBg: "linear-gradient(135deg, #2c3e2d 0%, #1a2b1d 100%)",
            blackboardBorder: "#8B4513",
            blackboardBorderDark: "#654321",
            chalkText: "#f0f0f0",
            chalkAnswer: "#90EE90",
            chalkHighlight: "#FFD700",
            pedestalBg: "linear-gradient(135deg, #ffffff 0%, #f8f8f8 50%, #e8e8e8 100%)",
            pedestalBorder: "#d4d4aa",
            pedestalBorderDark: "#c9c9a0",
            pedestalText: "#2c2c2c",
            pedestalHighlight: "#8B4513"
        },
        darkMode: {
            name: "Dark Mode",
            primaryBg: "#1a1a1a",
            secondaryBg: "#2d2d2d",
            textPrimary: "#ffffff",
            textSecondary: "#cccccc",
            textTertiary: "#aaaaaa",
            textQuaternary: "#888888",
            textDisabled: "#666666",
            textDark: "#dddddd",
            textDarker: "#eeeeee",
            textLight: "#999999",
            buttonBg: "#333333",
            buttonBorder: "#555555",
            buttonShadow: "#000000",
            buttonDisabledBg: "#2a2a2a",
            buttonDisabledBorder: "#444444",
            borderPrimary: "#555555",
            borderSecondary: "#444444",
            borderDisabled: "#333333",
            shadowPrimary: "rgba(255, 255, 255, 0.1)",
            shadowLight: "rgba(255, 255, 255, 0.2)",
            accentColor: "#ff6b6b",
            specialGlow: "#4a4a4a",
            successColor: "#4a9960",
            successText: "#90ee90",
            errorColor: "#cc5555",
            errorText: "#ff6b6b",
            warningBg: "#3d2f1f",
            warningLight: "#4a2c2c",
            neutralLight: "#3a3a3a",
            neutralSuccess: "#2d4a2d",
            infoBg: "#1f2d3a",
            infoBorder: "#4a6b7a",
            infoText: "#8bb8cc",
            white: "#ffffff",
            whiteSecondary: "#2a2a2a",
            whiteTertiary: "#353535",
            whiteQuaternary: "#202030",
            whiteQuinary: "#252525",
            scrollbarThumb: "#555555",
            scrollbarThumbHover: "#777777",
            toastClose: "rgba(255, 255, 255, 0.5)",
            toastCloseHover: "rgba(255, 255, 255, 0.8)",
            inputInvalid: "#cc5555",
            blackboardBg: "linear-gradient(135deg, #0f1f0f 0%, #0a1a0a 100%)",
            blackboardBorder: "#654321",
            blackboardBorderDark: "#432818",
            chalkText: "#e0e0e0",
            chalkAnswer: "#70cc70",
            chalkHighlight: "#ccaa00",
            pedestalBg: "linear-gradient(135deg, #2a2a2a 0%, #1f1f1f 50%, #1a1a1a 100%)",
            pedestalBorder: "#555544",
            pedestalBorderDark: "#444433",
            pedestalText: "#cccccc",
            pedestalHighlight: "#aa7744"
        },
        schoolSpirit: {
            name: "Blue Blast",
            primaryBg: "#e8f4f8",
            secondaryBg: "#b3d9e8",
            textPrimary: "#1a365d",
            textSecondary: "#2c5282",
            textTertiary: "#2a4d6b",
            textQuaternary: "#3a5f7f",
            textDisabled: "#718096",
            textDark: "#1a2b3a",
            textDarker: "#152631",
            textLight: "#6b7d8f",
            buttonBg: "#ebf8ff",
            buttonBorder: "#2c5aa0",
            buttonShadow: "#2c5aa0",
            buttonDisabledBg: "#a0aec0",
            buttonDisabledBorder: "#718096",
            borderPrimary: "#2c5aa0",
            borderSecondary: "#90cdf4",
            borderDisabled: "#718096",
            shadowPrimary: "rgba(44, 90, 160, 0.3)",
            shadowLight: "rgba(44, 90, 160, 0.5)",
            accentColor: "#2c5aa0",
            specialGlow: "#90cdf4",
            successColor: "#68d391",
            successText: "#2f855a",
            errorColor: "#fc8181",
            errorText: "#e53e3e",
            warningBg: "#fef5e7",
            warningLight: "#fed7d7",
            neutralLight: "#e2e8f0",
            neutralSuccess: "#c6f6d5",
            infoBg: "#e6fffa",
            infoBorder: "#38b2ac",
            infoText: "#234e52",
            white: "#ffffff",
            whiteSecondary: "#f7fafc",
            whiteTertiary: "#edf2f7",
            whiteQuaternary: "#e6f3ff",
            whiteQuinary: "#f0f8ff",
            scrollbarThumb: "#90cdf4",
            scrollbarThumbHover: "#63b3ed",
            toastClose: "rgba(26, 54, 93, 0.5)",
            toastCloseHover: "rgba(26, 54, 93, 0.8)",
            inputInvalid: "#fc8181",
            blackboardBg: "linear-gradient(135deg, #1e3a5f 0%, #1a2e4a 100%)",
            blackboardBorder: "#4a90a4",
            blackboardBorderDark: "#2c5aa0",
            chalkText: "#e6f3ff",
            chalkAnswer: "#68d391",
            chalkHighlight: "#ffd700",
            pedestalBg: "linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 50%, #ddeeff 100%)",
            pedestalBorder: "#90cdf4",
            pedestalBorderDark: "#63b3ed",
            pedestalText: "#1a365d",
            pedestalHighlight: "#2c5aa0"
        },
        sunset: {
            name: "Peachy Sunset",
            primaryBg: "#fff5f0",
            secondaryBg: "#fed7c7",
            textPrimary: "#744210",
            textSecondary: "#975a16",
            textTertiary: "#8b4d13",
            textQuaternary: "#a0651a",
            textDisabled: "#a0816a",
            textDark: "#5a320c",
            textDarker: "#4a2a0a",
            textLight: "#b8926f",
            buttonBg: "#fff5f0",
            buttonBorder: "#c05621",
            buttonShadow: "#c05621",
            buttonDisabledBg: "#d69e2e",
            buttonDisabledBorder: "#b7791f",
            borderPrimary: "#c05621",
            borderSecondary: "#fbd38d",
            borderDisabled: "#b7791f",
            shadowPrimary: "rgba(192, 86, 33, 0.3)",
            shadowLight: "rgba(192, 86, 33, 0.5)",
            accentColor: "#dd6b20",
            specialGlow: "#fbd38d",
            successColor: "#d69e2e",
            successText: "#975a16",
            errorColor: "#e53e3e",
            errorText: "#c53030",
            warningBg: "#fffbeb",
            warningLight: "#fed7d7",
            neutralLight: "#faf5f0",
            neutralSuccess: "#f0fff4",
            infoBg: "#fff5f0",
            infoBorder: "#dd6b20",
            infoText: "#744210",
            white: "#ffffff",
            whiteSecondary: "#fffcf9",
            whiteTertiary: "#faf5f0",
            whiteQuaternary: "#fff8f0",
            whiteQuinary: "#fffaf5",
            scrollbarThumb: "#fbd38d",
            scrollbarThumbHover: "#f6ad55",
            toastClose: "rgba(116, 66, 16, 0.5)",
            toastCloseHover: "rgba(116, 66, 16, 0.8)",
            inputInvalid: "#e53e3e",
            blackboardBg: "linear-gradient(135deg, #8b4d13 0%, #744210 100%)",
            blackboardBorder: "#c05621",
            blackboardBorderDark: "#975a16",
            chalkText: "#fff5f0",
            chalkAnswer: "#d69e2e",
            chalkHighlight: "#ffd700",
            pedestalBg: "linear-gradient(135deg, #fff8f0 0%, #fff5f0 50%, #faf0eb 100%)",
            pedestalBorder: "#fbd38d",
            pedestalBorderDark: "#f6ad55",
            pedestalText: "#744210",
            pedestalHighlight: "#c05621"
        },
        forest: {
            name: "Forest Green",
            primaryBg: "#f0fff4",
            secondaryBg: "#c6f6d5",
            textPrimary: "#1a365d",
            textSecondary: "#2f855a",
            textTertiary: "#276749",
            textQuaternary: "#38a169",
            textDisabled: "#68d391",
            textDark: "#1a202c",
            textDarker: "#171923",
            textLight: "#68d391",
            buttonBg: "#f0fff4",
            buttonBorder: "#2f855a",
            buttonShadow: "#2f855a",
            buttonDisabledBg: "#9ae6b4",
            buttonDisabledBorder: "#68d391",
            borderPrimary: "#2f855a",
            borderSecondary: "#9ae6b4",
            borderDisabled: "#68d391",
            shadowPrimary: "rgba(47, 133, 90, 0.3)",
            shadowLight: "rgba(47, 133, 90, 0.5)",
            accentColor: "#38a169",
            specialGlow: "#9ae6b4",
            successColor: "#9ae6b4",
            successText: "#2f855a",
            errorColor: "#fc8181",
            errorText: "#e53e3e",
            warningBg: "#fefcbf",
            warningLight: "#fed7d7",
            neutralLight: "#f0fff4",
            neutralSuccess: "#c6f6d5",
            infoBg: "#e6fffa",
            infoBorder: "#38a169",
            infoText: "#234e52",
            white: "#ffffff",
            whiteSecondary: "#f7fafc",
            whiteTertiary: "#edf2f7",
            whiteQuaternary: "#f0fff4",
            whiteQuinary: "#f7fcf8",
            scrollbarThumb: "#9ae6b4",
            scrollbarThumbHover: "#68d391",
            toastClose: "rgba(47, 133, 90, 0.5)",
            toastCloseHover: "rgba(47, 133, 90, 0.8)",
            inputInvalid: "#fc8181",
            blackboardBg: "linear-gradient(135deg, #1a4731 0%, #1a3d2e 100%)",
            blackboardBorder: "#2f855a",
            blackboardBorderDark: "#276749",
            chalkText: "#f0fff4",
            chalkAnswer: "#9ae6b4",
            chalkHighlight: "#ffd700",
            pedestalBg: "linear-gradient(135deg, #f0fff4 0%, #e6fffa 50%, #c6f6d5 100%)",
            pedestalBorder: "#9ae6b4",
            pedestalBorderDark: "#68d391",
            pedestalText: "#1a365d",
            pedestalHighlight: "#2f855a"
        },
        highContrast: {
            name: "High Contrast",
            primaryBg: "#ffffff",
            secondaryBg: "#f7f7f7",
            textPrimary: "#000000",
            textSecondary: "#000000",
            textTertiary: "#000000",
            textQuaternary: "#000000",
            textDisabled: "#666666",
            textDark: "#000000",
            textDarker: "#000000",
            textLight: "#333333",
            buttonBg: "#ffffff",
            buttonBorder: "#000000",
            buttonShadow: "#000000",
            buttonDisabledBg: "#cccccc",
            buttonDisabledBorder: "#666666",
            borderPrimary: "#000000",
            borderSecondary: "#000000",
            borderDisabled: "#666666",
            shadowPrimary: "rgba(0, 0, 0, 0.5)",
            shadowLight: "rgba(0, 0, 0, 0.7)",
            accentColor: "#ff0000",
            specialGlow: "#cccccc",
            successColor: "#00ff00",
            successText: "#008000",
            errorColor: "#ff0000",
            errorText: "#cc0000",
            warningBg: "#ffff00",
            warningLight: "#ffcccc",
            neutralLight: "#f0f0f0",
            neutralSuccess: "#ccffcc",
            infoBg: "#e0e0ff",
            infoBorder: "#0000ff",
            infoText: "#000080",
            white: "#ffffff",
            whiteSecondary: "#fafafa",
            whiteTertiary: "#f0f0f0",
            whiteQuaternary: "#f8f8ff",
            whiteQuinary: "#fcfcfc",
            scrollbarThumb: "#666666",
            scrollbarThumbHover: "#333333",
            toastClose: "rgba(0, 0, 0, 0.7)",
            toastCloseHover: "rgba(0, 0, 0, 0.9)",
            inputInvalid: "#ff0000",
            blackboardBg: "linear-gradient(135deg, #000000 0%, #1a1a1a 100%)",
            blackboardBorder: "#ffffff",
            blackboardBorderDark: "#cccccc",
            chalkText: "#ffffff",
            chalkAnswer: "#00ff00",
            chalkHighlight: "#ffff00",
            pedestalBg: "linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)",
            pedestalBorder: "#000000",
            pedestalBorderDark: "#333333",
            pedestalText: "#000000",
            pedestalHighlight: "#ff0000"
        },
        sunnyDay: {
            name: "Bright Sunny Day",
            primaryBg: "#f0f9ff",
            secondaryBg: "#e0f2fe",
            textPrimary: "#075985",
            textSecondary: "#0c4a6e",
            textTertiary: "#083344",
            textQuaternary: "#0284c7",
            textDisabled: "#7dd3fc",
            textDark: "#082f49",
            textDarker: "#0c2433",
            textLight: "#38bdf8",
            buttonBg: "#facc15",
            buttonBorder: "#ca8a04",
            buttonShadow: "#a16207",
            buttonDisabledBg: "#fde68a",
            buttonDisabledBorder: "#fcd34d",
            borderPrimary: "#7dd3fc",
            borderSecondary: "#bae6fd",
            borderDisabled: "#a5f3fc",
            shadowPrimary: "rgba(2, 132, 199, 0.2)",
            shadowLight: "rgba(2, 132, 199, 0.4)",
            accentColor: "#fbbf24",
            specialGlow: "#fef08a",
            successColor: "#86efac",
            successText: "#15803d",
            errorColor: "#fca5a5",
            errorText: "#b91c1c",
            warningBg: "#fef3c7",
            warningLight: "#fde68a",
            neutralLight: "#f0f9ff",
            neutralSuccess: "#dcfce7",
            infoBg: "#e0f2fe",
            infoBorder: "#0ea5e9",
            infoText: "#0369a1",
            white: "#ffffff",
            whiteSecondary: "#f8fafc",
            whiteTertiary: "#f1f5f9",
            whiteQuaternary: "#e2e8f0",
            whiteQuinary: "#d1d5db",
            scrollbarThumb: "#bae6fd",
            scrollbarThumbHover: "#7dd3fc",
            toastClose: "rgba(8, 47, 73, 0.5)",
            toastCloseHover: "rgba(8, 47, 73, 0.8)",
            inputInvalid: "#fca5a5",
            blackboardBg: "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
            blackboardBorder: "#7dd3fc",
            blackboardBorderDark: "#38bdf8",
            chalkText: "#075985",
            chalkAnswer: "#16a34a",
            chalkHighlight: "#facc15",
            pedestalBg: "linear-gradient(135deg, #ffffff 0%, #fefce8 50%, #fef9c3 100%)",
            pedestalBorder: "#fde68a",
            pedestalBorderDark: "#fcd34d",
            pedestalText: "#a16207",
            pedestalHighlight: "#ca8a04",
        },
        auroraBorealis: {
            name: "Aurora Borealis",
            primaryBg: "#0d1a26",
            secondaryBg: "#1a2b3c",
            textPrimary: "#eaf2f8",
            textSecondary: "#c3dae8",
            textTertiary: "#a9c5d9",
            textQuaternary: "#8fb1cc",
            textDisabled: "#6a8a9e",
            textDark: "#f0f8ff",
            textDarker: "#ffffff",
            textLight: "#b0d4e7",
            buttonBg: "linear-gradient(45deg, #1abc9c, #3498db)",
            buttonBorder: "#16a085",
            buttonShadow: "#08121a",
            buttonDisabledBg: "#1f3a4e",
            buttonDisabledBorder: "#2c516d",
            borderPrimary: "#2c3e50",
            borderSecondary: "#22303f",
            borderDisabled: "#1d2833",
            shadowPrimary: "rgba(0, 0, 0, 0.5)",
            shadowLight: "rgba(0, 0, 0, 0.7)",
            accentColor: "#9b59b6",
            specialGlow: "rgba(26, 188, 156, 0.2)",
            successColor: "#2ecc71",
            successText: "#a2e8c0",
            errorColor: "#e74c3c",
            errorText: "#f5b7b1",
            warningBg: "#3e2f1e",
            warningLight: "#4a3c2c",
            neutralLight: "#2c3e50",
            neutralSuccess: "#2a4a3a",
            infoBg: "rgba(52, 152, 219, 0.1)",
            infoBorder: "#3498db",
            infoText: "#a9d6f5",
            white: "#ffffff",
            whiteSecondary: "#1f2d3d",
            whiteTertiary: "#2a3b4c",
            whiteQuaternary: "#15202b",
            whiteQuinary: "#192734",
            scrollbarThumb: "#2c3e50",
            scrollbarThumbHover: "#34495e",
            toastClose: "rgba(234, 242, 248, 0.5)",
            toastCloseHover: "rgba(234, 242, 248, 0.8)",
            inputInvalid: "#e74c3c",
            blackboardBg: "linear-gradient(135deg, #08121a 0%, #000000 100%)",
            blackboardBorder: "#2c3e50",
            blackboardBorderDark: "#1a2b3c",
            chalkText: "#f0f8ff",
            chalkAnswer: "#2ecc71",
            chalkHighlight: "#1abc9c",
            pedestalBg: "linear-gradient(135deg, #1a2b3c 0%, #0d1a26 50%, #08121a 100%)",
            pedestalBorder: "#22303f",
            pedestalBorderDark: "#1d2833",
            pedestalText: "#eaf2f8",
            pedestalHighlight: "#9b59b6",
        },
        hhisTheme: {
            name: "HHIS Theme",

            // Base backgrounds - subtle blue tints
            primaryBg: "#f8fbfe",
            secondaryBg: "#f1f7fd",

            // Text hierarchy with refined blue undertones
            textPrimary: "#1e3a52",
            textSecondary: "#2d4a5c",
            textTertiary: "#4a657a",
            textQuaternary: "#6b7f91",
            textDisabled: "#9bb0c1",
            textDark: "#0f1f2e",
            textDarker: "#041119",
            textLight: "#7a8ea3",

            // Interactive elements
            buttonBg: "#e8f2fd",
            buttonBorder: "#4a87c7",     // Refined version of #0C71C3
            buttonShadow: "#2d5a94",
            buttonDisabledBg: "#f5f8fb",
            buttonDisabledBorder: "#c1d1e0",

            // Borders
            borderPrimary: "#4a87c7",    // Elegant blue (muted #0C71C3)
            borderSecondary: "#c85650",  // Refined red (muted #e02b20)
            borderDisabled: "#d4e1ed",

            // Shadows
            shadowPrimary: "rgba(74, 135, 199, 0.15)",
            shadowLight: "rgba(74, 135, 199, 0.08)",

            // Accent colors
            accentColor: "#4a87c7",
            specialGlow: "#6ba3d6",

            // Semantic colors
            successColor: "#4a7c59",
            successText: "#2d5233",
            errorColor: "#c85650",       // Muted version of #e02b20
            errorText: "#a03c2f",

            // Warning colors
            warningBg: "#fef9f6",
            warningLight: "#fcf1e8",

            // Neutrals
            neutralLight: "#f4f8fc",
            neutralSuccess: "#f2f7f4",

            // Info colors
            infoBg: "#f8fbfe",
            infoBorder: "#4a87c7",
            infoText: "#2d5a94",

            // Base colors
            white: "#ffffff",
            whiteSecondary: "#f8fbfe",
            whiteTertiary: "#f1f7fd",
            whiteQuaternary: "#eaf4fc",
            whiteQuinary: "#e3f1fb",

            // UI elements
            scrollbarThumb: "#4a87c7",
            scrollbarThumbHover: "#2d5a94",
            toastClose: "rgba(30, 58, 82, 0.4)",
            toastCloseHover: "rgba(30, 58, 82, 0.7)",

            inputInvalid: "#c85650",

            // Special backgrounds with elegant gradients
            blackboardBg: "linear-gradient(135deg, #f8fbfe 0%, #eef6fd 25%, #e3f1fb 50%, #d8ecf9 100%)",
            blackboardBorder: "#4a87c7",
            blackboardBorderDark: "#2d5a94",
            chalkText: "#1e3a52",
            chalkAnswer: "#4a7c59",
            chalkHighlight: "#d4842a",

            pedestalBg: "linear-gradient(135deg, #f1f7fd 0%, #e8f2fd 25%, #ddeaf9 50%, #d2e3f6 75%, #c7dbf3 100%)",
            pedestalBorder: "#4a87c7",
            pedestalBorderDark: "#2d5a94",
            pedestalText: "#1e3a52",
            pedestalHighlight: "#6ba3d6"
        },
        glassAndClass: {
            name: "Glass & Class",
            primaryBg: "rgba(255, 255, 255, 0.8)",
            secondaryBg: "rgba(248, 249, 250, 0.9)",
            textPrimary: "#2c3e50",
            textSecondary: "#34495e",
            textTertiary: "#5d6d7e",
            textQuaternary: "#7f8c8d",
            textDisabled: "rgba(149, 165, 166, 0.6)",
            textDark: "#1c2833",
            textDarker: "#17202a",
            textLight: "#aab7b8",
            buttonBg: "rgba(255, 255, 255, 0.7)",
            buttonBorder: "rgba(52, 73, 94, 0.8)",
            buttonShadow: "rgba(52, 73, 94, 0.3)",
            buttonDisabledBg: "rgba(236, 240, 241, 0.5)",
            buttonDisabledBorder: "rgba(149, 165, 166, 0.5)",
            borderPrimary: "rgba(52, 73, 94, 0.8)",
            borderSecondary: "rgba(189, 195, 199, 0.6)",
            borderDisabled: "rgba(149, 165, 166, 0.4)",
            shadowPrimary: "rgba(44, 62, 80, 0.15)",
            shadowLight: "rgba(44, 62, 80, 0.25)",
            accentColor: "rgba(41, 128, 185, 0.9)",
            specialGlow: "rgba(174, 214, 241, 0.7)",
            successColor: "rgba(39, 174, 96, 0.8)",
            successText: "#27ae60",
            errorColor: "rgba(231, 76, 60, 0.8)",
            errorText: "#e74c3c",
            warningBg: "rgba(254, 249, 231, 0.9)",
            warningLight: "rgba(253, 237, 236, 0.8)",
            neutralLight: "rgba(236, 240, 241, 0.7)",
            neutralSuccess: "rgba(212, 239, 223, 0.8)",
            infoBg: "rgba(235, 245, 251, 0.9)",
            infoBorder: "rgba(52, 152, 219, 0.7)",
            infoText: "#2980b9",
            white: "rgba(255, 255, 255, 0.95)",
            whiteSecondary: "rgba(253, 254, 254, 0.9)",
            whiteTertiary: "rgba(245, 246, 247, 0.85)",
            whiteQuaternary: "rgba(251, 252, 252, 0.8)",
            whiteQuinary: "rgba(249, 250, 251, 0.9)",
            scrollbarThumb: "rgba(174, 214, 241, 0.8)",
            scrollbarThumbHover: "rgba(133, 193, 233, 0.9)",
            toastClose: "rgba(44, 62, 80, 0.6)",
            toastCloseHover: "rgba(44, 62, 80, 0.9)",
            inputInvalid: "rgba(231, 76, 60, 0.8)",
            blackboardBg: "linear-gradient(135deg, rgba(44, 62, 80, 0.95) 0%, rgba(28, 40, 51, 0.98) 100%)",
            blackboardBorder: "rgba(52, 152, 219, 0.8)",
            blackboardBorderDark: "rgba(41, 128, 185, 0.9)",
            chalkText: "rgba(255, 255, 255, 0.95)",
            chalkAnswer: "rgba(39, 174, 96, 0.9)",
            chalkHighlight: "rgba(241, 196, 15, 0.9)",
            pedestalBg: "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 249, 250, 0.8) 50%, rgba(236, 240, 241, 0.7) 100%)",
            pedestalBorder: "rgba(174, 214, 241, 0.8)",
            pedestalBorderDark: "rgba(133, 193, 233, 0.9)",
            pedestalText: "#2c3e50",
            pedestalHighlight: "rgba(52, 152, 219, 0.8)"
        },
        midnightPurple: {
            name: "Solarized Daylight",
            // Base backgrounds - Solarized light (base3, base2)
            primaryBg: "#fdf6e3",        // Solarized base3 (lightest)
            secondaryBg: "#eee8d5",      // Solarized base2

            // Text hierarchy - tuned for light background
            textPrimary: "#657b83",      // Solarized base00 (primary content)
            textSecondary: "#586e75",    // Solarized base01 (secondary content)
            textTertiary: "#839496",     // Solarized base0 (optional emphasis)
            textQuaternary: "#93a1a1",   // Solarized base1 (less important)
            textDisabled: "#93a1a1",     // De-emphasized on light
            textDark: "#073642",         // Solarized base02 (for contrast text)
            textDarker: "#002b36",       // Solarized base03 (strong contrast)
            textLight: "#93a1a1",        // Solarized base1 (emphasized content)

            // Interactive elements
            buttonBg: "#eee8d5",         // Light variant of background
            buttonBorder: "#268bd2",     // Solarized blue
            buttonShadow: "#2aa198",     // Solarized cyan shadow
            buttonDisabledBg: "#eee8d5", // Muted background for disabled
            buttonDisabledBorder: "#93a1a1", // Solarized base1

            // Borders using Solarized accent colors
            borderPrimary: "#268bd2",    // Solarized blue
            borderSecondary: "#2aa198",  // Solarized cyan
            borderDisabled: "#93a1a1",   // Solarized base1

            // Softer shadows on light background
            shadowPrimary: "rgba(38, 139, 210, 0.25)",   // Blue shadow
            shadowLight: "rgba(42, 161, 152, 0.2)",      // Cyan shadow

            // Accent colors from Solarized palette
            accentColor: "#268bd2",      // Solarized blue
            specialGlow: "#2aa198",      // Solarized cyan

            // Semantic colors using Solarized's vibrant colors
            successColor: "#859900",     // Solarized green
            successText: "#859900",      // Same green for text
            errorColor: "#dc322f",       // Solarized red
            errorText: "#dc322f",        // Same red for text

            // Warning using Solarized yellow/orange tints
            warningBg: "#fff7e0",        // Pale yellow background
            warningLight: "#fef1cf",     // Lighter variant

            // Neutral variants
            neutralLight: "#eee8d5",     // Solarized base2
            neutralSuccess: "#f3f8e6",   // Light green variant

            // Info colors using Solarized violet/blue
            infoBg: "#e6f0f7",           // Pale blue variant
            infoBorder: "#6c71c4",       // Solarized violet
            infoText: "#268bd2",         // Solarized blue

            // Base colors
            white: "#fdf6e3",            // Solarized base3
            whiteSecondary: "#eee8d5",   // Solarized base2
            whiteTertiary: "#f5efdc",    // Soft light
            whiteQuaternary: "#f9f2e4",  // Softer light
            whiteQuinary: "#fcf7eb",     // Softest light

            // UI elements
            scrollbarThumb: "#268bd2",           // Solarized blue
            scrollbarThumbHover: "#2aa198",      // Solarized cyan
            toastClose: "rgba(101, 123, 131, 0.6)",        // base00 with opacity
            toastCloseHover: "rgba(101, 123, 131, 0.9)",   // base00 with higher opacity

            inputInvalid: "#dc322f",     // Solarized red

            // Special gradient backgrounds
            blackboardBg: "linear-gradient(135deg, #fdf6e3 0%, #eee8d5 50%, #e7dfc3 100%)",
            blackboardBorder: "#2aa198",      // Solarized blue
            blackboardBorderDark: "#2aa198",  // Solarized cyan
            chalkText: "#073642",             // Dark contrast text
            chalkAnswer: "#859900",           // Solarized green
            chalkHighlight: "#b58900",        // Solarized yellow

            pedestalBg: "linear-gradient(135deg, #eee8d5 0%, #f5efdc 50%, #fcf7eb 100%)",
            pedestalBorder: "#2aa198",        // Solarized blue  
            pedestalBorderDark: "#2aa198",    // Solarized cyan
            pedestalText: "#657b83",          // Solarized base00
            pedestalHighlight: "#6c71c4"      // Solarized violet
        },
        deepSpace: {
            name: "Deep Space",
            primaryBg: "#0a0e1a",
            secondaryBg: "#151b2e",
            textPrimary: "#e2e8f0",
            textSecondary: "#cbd5e1",
            textTertiary: "#94a3b8",
            textQuaternary: "#64748b",
            textDisabled: "#475569",
            textDark: "#f1f5f9",
            textDarker: "#ffffff",
            textLight: "#64748b",
            buttonBg: "#1e293b",
            buttonBorder: "#0ea5e9",
            buttonShadow: "#0284c7",
            buttonDisabledBg: "#334155",
            buttonDisabledBorder: "#475569",
            borderPrimary: "#0ea5e9",
            borderSecondary: "#374151",
            borderDisabled: "#475569",
            shadowPrimary: "rgba(14, 165, 233, 0.3)",
            shadowLight: "rgba(14, 165, 233, 0.5)",
            accentColor: "#06b6d4",
            specialGlow: "#22d3ee",
            successColor: "#059669",
            successText: "#10b981",
            errorColor: "#dc2626",
            errorText: "#ef4444",
            warningBg: "#1c1917",
            warningLight: "#292524",
            neutralLight: "#1f2937",
            neutralSuccess: "#052e16",
            infoBg: "#0c1929",
            infoBorder: "#0369a1",
            infoText: "#7dd3fc",
            white: "#ffffff",
            whiteSecondary: "#151b2e",
            whiteTertiary: "#1f2937",
            whiteQuaternary: "#0f1419",
            whiteQuinary: "#111827",
            scrollbarThumb: "#374151",
            scrollbarThumbHover: "#4b5563",
            toastClose: "rgba(226, 232, 240, 0.5)",
            toastCloseHover: "rgba(226, 232, 240, 0.8)",
            inputInvalid: "#dc2626",
            blackboardBg: "linear-gradient(135deg, #020617 0%, #0a0e1a 50%, #1e293b 100%)",
            blackboardBorder: "#0ea5e9",
            blackboardBorderDark: "#0284c7",
            chalkText: "#e2e8f0",
            chalkAnswer: "#22c55e",
            chalkHighlight: "#facc15",
            pedestalBg: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
            pedestalBorder: "#0ea5e9",
            pedestalBorderDark: "#0284c7",
            pedestalText: "#e2e8f0",
            pedestalHighlight: "#06b6d4"
        }
    };

    // Font options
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

    const handleThemeChange = (themeKey) => {
        setCurrentThemeKey(themeKey);
        const themeData = themes[themeKey];
        applyTheme(themeData);
        saveThemeToLocalStorage(themeKey, themeData);
    };

    const handleFontChange = (fontKey) => {
        setCurrentFont(fontKey);
        applyFont(fontKey);
        saveFontToLocalStorage(fontKey);
    };

    const handleButtonVisibilityChange = (isVisible) => {
        setButtonsVisible(isVisible);
        saveButtonVisibilityToLocalStorage(isVisible);
        // Notify App.jsx about the change
        onButtonsVisibilityChange(isVisible);
    };

    // Helper function to merge custom theme with current theme
    const mergeThemeWithCurrent = (customTheme) => {
        // Get the current theme as the base
        const currentTheme = themes[currentThemeKey] || themes['original'];

        // Merge custom theme with current theme, with custom theme taking precedence
        // This ensures all properties are defined even if custom theme is partial
        const completeTheme = {
            ...currentTheme,
            ...customTheme
        };

        return completeTheme;
    };

    const handleCustomThemeSubmit = () => {
        try {
            const parsedData = JSON.parse(customThemeJson);

            // Check if this is the new complete configuration format
            if (parsedData.theme && parsedData.fontFamily !== undefined && parsedData.discreetButtons !== undefined) {
                // New format: complete configuration
                const customTheme = parsedData.theme;
                const fontFamily = parsedData.fontFamily;
                const discreetButtons = parsedData.discreetButtons;

                // Merge custom theme with current theme to fill in any missing properties
                const completeTheme = mergeThemeWithCurrent(customTheme);

                // Apply all settings
                setCurrentThemeKey('custom');
                applyTheme(completeTheme);
                saveThemeToLocalStorage('custom', completeTheme);
                setCustomThemeData({ ...parsedData, theme: completeTheme });

                setCurrentFont(fontFamily);
                applyFont(fontFamily);
                saveFontToLocalStorage(fontFamily);

                const buttonsVisibleState = !discreetButtons; // discreetButtons true means buttons hidden
                setButtonsVisible(buttonsVisibleState);
                saveButtonVisibilityToLocalStorage(buttonsVisibleState);
                onButtonsVisibilityChange(buttonsVisibleState);

                setCustomThemeName(completeTheme.name || customTheme.name || "Custom Theme");
                setJsonError('');
            } else {
                setJsonError(`Missing required properties. Please ensure your JSON includes 'theme', 'fontFamily', and 'discreetButtons'.`);
                return;
            }

            setCustomThemeJson('');
            setShowCustomInput(false);
        } catch (error) {
            setJsonError('Invalid JSON format. Please check your syntax.');
        }
    };

    const getThemePreview = (theme) => {
        return {
            backgroundColor: theme.secondaryBg,
            color: theme.textPrimary,
            border: `2px solid ${theme.buttonBorder}`,
        };
    };

    const exportCurrentTheme = () => {
        const themeToExport = themes[currentThemeKey] || customThemeData.theme || themes['original'];

        // Create complete configuration object including all settings
        const completeConfig = {
            theme: themeToExport,
            fontFamily: currentFont,
            discreetButtons: !buttonsVisible, // true when buttons are hidden
        };

        const jsonString = JSON.stringify(completeConfig, null, 2);

        // Copy to clipboard
        navigator.clipboard.writeText(jsonString).then(() => {
            alert('Complete configuration JSON copied to clipboard!\n\nIncludes: Theme, Font, and Button display settings.');
        }).catch(() => {
            // Fallback: show in a modal or textarea
            const textarea = document.createElement('textarea');
            textarea.value = jsonString;
            document.body.appendChild(textarea);
            textarea.select();
            navigator.clipboard.writeText(textarea.value)
                .then(() => alert('Complete configuration JSON copied to clipboard!\n\nIncludes: Theme, Font, and Button display settings.'))
                .catch(() => alert('Failed to copy configuration JSON to clipboard.'));
            document.body.removeChild(textarea);
        });
    };

    return (
        <div className="board-div theme-selector">
            <h2 className="board-title">Theme Customization</h2>

            <button
                onClick={() => setIsExpanded(!isExpanded)}
            >
                {isExpanded ? 'Hide Theme Options' : 'Show Theme Options'}
            </button>

            {isExpanded && (
                <div className="theme-options">
                    {/* Font Selection */}
                    <div className="theme-section">
                        <h3>Font Family</h3>
                        <select
                            value={currentFont}
                            onChange={(e) => handleFontChange(e.target.value)}
                            className="font-selector"
                        >
                            {Object.entries(fonts).map(([key, value]) => (
                                <option key={key} value={key} style={{ fontFamily: value }}>
                                    {key.charAt(0).toUpperCase() + key.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Button Visibility Control */}
                    <div className="theme-section">
                        <h3>Button Display</h3>
                        <button
                            onClick={() => handleButtonVisibilityChange(!buttonsVisible)}
                            className={`lowkey-buttons-btn ${!buttonsVisible ? 'active' : ''}`}
                        >
                            {buttonsVisible ? "Use Lowkey Buttons" : "Use Highkey Buttons"}
                        </button>
                        <p className="feature-description">
                            {!buttonsVisible ? 'Buttons are low profile for a cleaner interface' : 'All buttons are thick and animated'}
                        </p>
                    </div>

                    {/* Theme Selection */}
                    <div className="theme-section">
                        <h3>Color Themes</h3>
                        <div className="theme-grid">
                            {Object.entries(themes).map(([key, theme]) => (
                                <div key={key} className="theme-option">
                                    <button
                                        onClick={() => handleThemeChange(key)}
                                        className={`theme-btn ${currentThemeKey === key ? 'active-theme-btn' : ''}`}
                                    >
                                        {theme.name}
                                    </button>
                                    <div className="theme-preview" style={getThemePreview(theme)}>
                                        Preview
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Custom Theme Section */}
                    <div className="theme-section">
                        <h3>Import/Export Settings</h3>
                        <div className="custom-theme-controls">
                            <button
                                onClick={() => setShowCustomInput(!showCustomInput)}
                            >
                                {showCustomInput ? 'Hide' : 'Import'} Configuration
                            </button>

                            <button
                                onClick={exportCurrentTheme}
                            >
                                Copy JSON Configuration
                            </button>
                        </div>

                        {showCustomInput && (
                            <div className="custom-theme-input">
                                <p>Paste your configuration JSON (partial themes supported - missing properties will be filled from current theme):</p>
                                <textarea
                                    value={customThemeJson}
                                    onChange={(e) => setCustomThemeJson(e.target.value)}
                                    placeholder={`Paste configuration JSON here...

Complete configuration format:
{
  "theme": { ... },
  "fontFamily": "nunito",
  "discreetButtons": false
}

Note: Partial themes are supported! Missing theme properties will be filled with current theme values.`}
                                    rows="12"
                                    className="json-textarea"
                                />
                                {jsonError && <p className="json-error">{jsonError}</p>}
                                <div className="custom-theme-actions">
                                    <button onClick={handleCustomThemeSubmit} className="green-button">Apply Configuration</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Configuration Info */}
                    <div className="theme-section">
                        <h3>Current Configuration</h3>
                        <p>Active Theme: <strong>{themes[currentThemeKey]?.name || (currentThemeKey === 'custom' ? "(Custom) " + customThemeName : 'Custom Theme')}</strong></p>
                        <p>Font: <strong>{currentFont.charAt(0).toUpperCase() + currentFont.slice(1)}</strong></p>
                        <p>Button Display: <strong>{!buttonsVisible ? 'Lowkey' : 'Highkey'}</strong></p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThemeSelector;
