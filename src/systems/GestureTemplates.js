window.GestureTemplates = {
    templates: {},

    init() {
        this.templates = {
            l: this.createL(),
            v: this.createV(),
            z: this.createZ(),
            n: this.createN()
        };

        for (const key in this.templates) {
            this.templates[key].features = this.computeTemplateFeatures(this.templates[key].points);
        }
    },

    computeTemplateFeatures(points) {
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        for (const p of points) {
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        }
        const width = maxX - minX || 0.001;
        const height = maxY - minY || 0.001;
        const aspectRatio = height / width;

        let directionChanges = 0;
        for (let i = 2; i < points.length; i++) {
            const dx1 = points[i - 1].x - points[i - 2].x;
            const dy1 = points[i - 1].y - points[i - 2].y;
            const dx2 = points[i].x - points[i - 1].x;
            const dy2 = points[i].y - points[i - 1].y;
            const cross = dx1 * dy2 - dy1 * dx2;
            if (Math.abs(cross) > 0.001) {
                directionChanges++;
            }
        }
        const normDirChanges = directionChanges / points.length;

        const start = points[0];
        const end = points[points.length - 1];
        const totalLen = MathUtils.distance(start, end);
        let pathLen = 0;
        for (let i = 1; i < points.length; i++) {
            pathLen += MathUtils.distance(points[i - 1], points[i]);
        }
        const linearity = totalLen / (pathLen || 0.001);

        let verticalBias = 0;
        let horizontalBias = 0;
        for (let i = 1; i < points.length; i++) {
            const dx = Math.abs(points[i].x - points[i - 1].x);
            const dy = Math.abs(points[i].y - points[i - 1].y);
            verticalBias += dy;
            horizontalBias += dx;
        }
        const totalMove = verticalBias + horizontalBias || 0.001;
        const verticalRatio = verticalBias / totalMove;
        const horizontalRatio = horizontalBias / totalMove;

        const centroid = MathUtils.getCentroid(points);
        const distProfile = MathUtils.computeCentroidDistanceProfile(points);
        let distVariance = 0;
        const avgDist = distProfile.reduce((a, b) => a + b, 0) / distProfile.length;
        for (const d of distProfile) {
            distVariance += (d - avgDist) * (d - avgDist);
        }
        distVariance /= distProfile.length;

        return {
            aspectRatio,
            normDirChanges,
            linearity,
            verticalRatio,
            horizontalRatio,
            distVariance
        };
    },

    createTemplate(name, symbol, points) {
        return {
            name: name,
            symbol: symbol,
            points: points,
            dirHist: MathUtils.computeDirectionalHistogram(points),
            distProfile: MathUtils.computeCentroidDistanceProfile(points)
        };
    },

    interpolateVertices(vertices, numPoints) {
        const points = [];
        const totalSegments = vertices.length;
        const pointsPerSegment = numPoints / totalSegments;

        for (let s = 0; s < totalSegments; s++) {
            const start = vertices[s];
            const end = vertices[(s + 1) % totalSegments];
            const segPoints = s < totalSegments - 1 ? pointsPerSegment : numPoints - points.length;

            for (let i = 0; i < segPoints; i++) {
                const t = i / segPoints;
                points.push({
                    x: start.x + (end.x - start.x) * t,
                    y: start.y + (end.y - start.y) * t
                });
            }
        }
        return points;
    },

    createL() {
        const vertices = [
            { x: 0.2, y: 0.1 },
            { x: 0.2, y: 0.9 },
            { x: 0.8, y: 0.9 }
        ];
        const points = this.interpolateVertices(vertices, 64);
        return this.createTemplate('l', 'L', points);
    },

    createV() {
        const vertices = [
            { x: 0.05, y: 0.05 },
            { x: 0.5, y: 0.95 },
            { x: 0.95, y: 0.05 }
        ];
        const points = this.interpolateVertices(vertices, 64);
        return this.createTemplate('v', 'V', points);
    },

    createZ() {
        const vertices = [
            { x: 0.15, y: 0.1 },
            { x: 0.85, y: 0.1 },
            { x: 0.15, y: 0.9 },
            { x: 0.85, y: 0.9 }
        ];
        const points = this.interpolateVertices(vertices, 64);
        return this.createTemplate('z', 'Z', points);
    },

    createN() {
        const vertices = [
            { x: 0.2, y: 0.9 },
            { x: 0.2, y: 0.1 },
            { x: 0.8, y: 0.9 },
            { x: 0.8, y: 0.1 }
        ];
        const points = this.interpolateVertices(vertices, 64);
        return this.createTemplate('n', 'N', points);
    },

    getTemplate(name) {
        return this.templates[name] || null;
    },

    getAllTemplates() {
        return Object.values(this.templates);
    },

    getSymbol(name) {
        const template = this.getTemplate(name);
        return template ? template.symbol : '?';
    },

    getTemplatesByNames(names) {
        return names.map(n => this.templates[n]).filter(Boolean);
    }
};
