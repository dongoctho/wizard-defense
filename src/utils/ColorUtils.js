window.ColorUtils = {
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    },

    rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = Math.round(x).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    },

    darken(color, amount) {
        const rgb = this.hexToRgb(color);
        return this.rgbToHex(
            rgb.r * (1 - amount),
            rgb.g * (1 - amount),
            rgb.b * (1 - amount)
        );
    },

    lighten(color, amount) {
        const rgb = this.hexToRgb(color);
        return this.rgbToHex(
            rgb.r + (255 - rgb.r) * amount,
            rgb.g + (255 - rgb.g) * amount,
            rgb.b + (255 - rgb.b) * amount
        );
    },

    lerp(color1, color2, t) {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);
        return this.rgbToHex(
            this.lerpValue(c1.r, c2.r, t),
            this.lerpValue(c1.g, c2.g, t),
            this.lerpValue(c1.b, c2.b, t)
        );
    },

    lerpValue(a, b, t) {
        return a + (b - a) * t;
    },

    PHASER_COLORS: {
        BACKGROUND: 0x1a1a2e,
        WIZARD_BODY: 0x7c3aed,
        WIZARD_HAT: 0x5b21b6,
        WIZARD_SKIN: 0xfbbf24,
        WIZARD_STAFF: 0x92400e,
        WIZARD_ORB: 0x60a5fa,
        ROBOT_SCOUT: 0x22c55e,
        ROBOT_WORKER: 0x3b82f6,
        ROBOT_SOLDIER: 0xf97316,
        ROBOT_HEAVY: 0xef4444,
        ROBOT_ELITE: 0xa855f7,
        ROBOT_BOSS: 0xeab308,
        UI_TEXT: 0xffffff,
        HEALTH_BAR: 0xff4444,
        HEALTH_BG: 0x333333,
        COMBO: 0xffd700,
        CORRECT: 0x22c55e,
        WRONG: 0xef4444,
        GESTURE_LINE: 0xffffff,
        GESTURE_FEEDBACK: 0x22c55e
    },

    hexString: {
        BACKGROUND: '#1a1a2e',
        WIZARD_BODY: '#7c3aed',
        WIZARD_HAT: '#5b21b6',
        WIZARD_SKIN: '#fbbf24',
        WIZARD_STAFF: '#92400e',
        WIZARD_ORB: '#60a5fa',
        ROBOT_SCOUT: '#22c55e',
        ROBOT_WORKER: '#3b82f6',
        ROBOT_SOLDIER: '#f97316',
        ROBOT_HEAVY: '#ef4444',
        ROBOT_ELITE: '#a855f7',
        ROBOT_BOSS: '#eab308',
        UI_TEXT: '#ffffff',
        HEALTH_BAR: '#ff4444',
        HEALTH_BG: '#333333',
        COMBO: '#ffd700',
        CORRECT: '#22c55e',
        WRONG: '#ef4444',
        GESTURE_LINE: '#ffffff',
        GESTURE_FEEDBACK: '#22c55e'
    }
};
