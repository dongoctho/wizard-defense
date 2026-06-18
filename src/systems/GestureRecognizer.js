window.GestureRecognizer = {
    confidenceThreshold: GameConfig.GESTURE.CONFIDENCE_THRESHOLD,
    samplePoints: GameConfig.GESTURE.SAMPLE_POINTS,

    init() {
        GestureTemplates.init();
    },

    recognize(path) {
        if (path.length < 5) return null;

        const sampled = MathUtils.samplePoints(path, this.samplePoints);
        const normalized = MathUtils.normalizeToUnitSquare(sampled);

        const features = this.extractFeatures(normalized);

        let bestScore = -Infinity;
        let bestGesture = null;

        const templates = GestureTemplates.getAllTemplates();

        for (const template of templates) {
            const score = this.computeScore(features, template);

            if (score > bestScore) {
                bestScore = score;
                bestGesture = template.name;
            }
        }

        if (!bestGesture) return null;

        return {
            gesture: bestGesture,
            symbol: GestureTemplates.getSymbol(bestGesture),
            confidence: bestScore
        };
    },

    extractFeatures(points) {
        const dirHist = MathUtils.computeDirectionalHistogram(points);
        const distProfile = MathUtils.computeCentroidDistanceProfile(points);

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

        let linearity = 0;
        const start = points[0];
        const end = points[points.length - 1];
        const totalLen = MathUtils.distance(start, end);
        let pathLen = 0;
        for (let i = 1; i < points.length; i++) {
            pathLen += MathUtils.distance(points[i - 1], points[i]);
        }
        linearity = totalLen / (pathLen || 0.001);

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
        let distVariance = 0;
        const avgDist = distProfile.reduce((a, b) => a + b, 0) / distProfile.length;
        for (const d of distProfile) {
            distVariance += (d - avgDist) * (d - avgDist);
        }
        distVariance /= distProfile.length;

        return {
            dirHist,
            distProfile,
            aspectRatio,
            normDirChanges,
            linearity,
            verticalRatio,
            horizontalRatio,
            distVariance,
            points
        };
    },

    computeScore(features, template) {
        const tFeatures = template.features;

        const dirScore = MathUtils.cosineSimilarity(features.dirHist, template.dirHist);
        const distScore = MathUtils.correlation(features.distProfile, template.distProfile);
        const ptsScore = 1 - MathUtils.averageMinDistance(features.points, template.points);

        const arDiff = Math.abs(features.aspectRatio - tFeatures.aspectRatio);
        const arScore = Math.max(0, 1 - arDiff * 0.5);

        const dcDiff = Math.abs(features.normDirChanges - tFeatures.normDirChanges);
        const dcScore = Math.max(0, 1 - dcDiff * 3);

        const linDiff = Math.abs(features.linearity - tFeatures.linearity);
        const linScore = Math.max(0, 1 - linDiff * 2);

        const vrDiff = Math.abs(features.verticalRatio - tFeatures.verticalRatio);
        const vrScore = Math.max(0, 1 - vrDiff * 2);

        const varDiff = Math.abs(features.distVariance - tFeatures.distVariance);
        const varScore = Math.max(0, 1 - varDiff * 5);

        let penalty = 1.0;
        if (features.linearity > 0.9 && tFeatures.linearity < 0.4) {
            penalty *= 0.4;
        }
        if (features.normDirChanges < 0.03 && tFeatures.normDirChanges > 0.2) {
            penalty *= 0.4;
        }
        if (features.linearity < 0.4 && tFeatures.linearity > 0.9) {
            penalty *= 0.6;
        }

        const rawScore = (
            dirScore * 0.15 +
            distScore * 0.15 +
            ptsScore * 0.25 +
            arScore * 0.12 +
            dcScore * 0.12 +
            linScore * 0.08 +
            vrScore * 0.08 +
            varScore * 0.05
        );

        let bonus = 1.0;
        if (template.name === 'v') {
            const pts = features.points;
            const startY = pts[0].y;
            const endY = pts[pts.length - 1].y;
            const symmetry = 1 - Math.abs(startY - endY);
            if (symmetry > 0.6 && features.normDirChanges < 0.1) {
                bonus = 1.2;
            }
        }
        if (template.name === 'circle') {
            const pts = features.points;
            const startPt = pts[0];
            const endPt = pts[pts.length - 1];
            const closure = 1 - MathUtils.distance(startPt, endPt);
            if (closure > 0.7 && features.normDirChanges > 0.1) {
                bonus = 1.25;
            }
        }

        return rawScore * penalty * bonus;
    },

    getAvailableGestures() {
        return Object.keys(GestureTemplates.templates);
    },

    getRandomGesture() {
        const gestures = this.getAvailableGestures();
        return gestures[MathUtils.randomInt(0, gestures.length - 1)];
    }
};
