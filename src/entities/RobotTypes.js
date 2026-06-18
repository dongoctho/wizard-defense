window.RobotTypes = {
    types: {
        drone: {
            name: 'Drone',
            symbol: 'l',
            hp: 1,
            speed: 0.3,
            points: 80,
            color: 0x6b7280,
            colorHex: '#6b7280',
            width: 40,
            height: 30,
            movement: 'straight',
            complexity: 1
        },
        scout: {
            name: 'Scout',
            symbol: 'v',
            hp: 1,
            speed: 0.28,
            points: 100,
            color: 0x22c55e,
            colorHex: '#22c55e',
            width: 50,
            height: 40,
            movement: 'straight',
            complexity: 1
        },
        elite: {
            name: 'Elite',
            symbol: 'z',
            hp: 3,
            speed: 0.15,
            points: 400,
            color: 0xa855f7,
            colorHex: '#a855f7',
            width: 70,
            height: 60,
            movement: 'zigzag',
            complexity: 3
        },
        champion: {
            name: 'Champion',
            symbol: 'n',
            hp: 3,
            speed: 0.13,
            points: 500,
            color: 0x14b8a6,
            colorHex: '#14b8a6',
            width: 70,
            height: 60,
            movement: 'hover',
            complexity: 4
        },
        boss: {
            name: 'Boss',
            symbols: ['v', 'z', 'n'],
            currentSymbolIndex: 0,
            hp: 8,
            speed: 0.08,
            points: 1500,
            color: 0xeab308,
            colorHex: '#eab308',
            width: 110,
            height: 100,
            movement: 'zigzag',
            complexity: 5,
            isBoss: true
        }
    },

    getType(name) {
        const type = this.types[name];
        if (!type) return this.types.scout;
        return JSON.parse(JSON.stringify(type));
    },

    getSymbol(type) {
        if (type.isBoss) {
            return type.symbols[type.currentSymbolIndex];
        }
        return type.symbol;
    },

    getAllTypes() {
        return Object.keys(this.types);
    },

    getRandomType(availableTypes) {
        const type = availableTypes[MathUtils.randomInt(0, availableTypes.length - 1)];
        return this.getType(type);
    }
};
