window.MathUtils = {
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    distance(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
    },

    randomRange(min, max) {
        return Math.random() * (max - min) + min;
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    normalizePoint(point, bounds) {
        const { minX, maxX, minY, maxY } = bounds;
        const rangeX = maxX - minX;
        const rangeY = maxY - minY;
        const scale = Math.max(rangeX, rangeY);
        return {
            x: (point.x - minX) / scale,
            y: (point.y - minY) / scale
        };
    },

    samplePoints(path, numPoints) {
        if (path.length < 2) return path;

        let totalLength = 0;
        const lengths = [0];

        for (let i = 1; i < path.length; i++) {
            totalLength += this.distance(path[i - 1], path[i]);
            lengths.push(totalLength);
        }

        const sampled = [];
        const interval = totalLength / (numPoints - 1);

        for (let i = 0; i < numPoints; i++) {
            const targetLength = i * interval;
            let segmentIndex = 0;

            while (segmentIndex < lengths.length - 1 && lengths[segmentIndex + 1] < targetLength) {
                segmentIndex++;
            }

            if (segmentIndex >= lengths.length - 1) {
                sampled.push({ ...path[path.length - 1] });
                continue;
            }

            const segStart = lengths[segmentIndex];
            const segEnd = lengths[segmentIndex + 1];
            const t = (targetLength - segStart) / (segEnd - segStart);

            sampled.push({
                x: this.lerp(path[segmentIndex].x, path[segmentIndex + 1].x, t),
                y: this.lerp(path[segmentIndex].y, path[segmentIndex + 1].y, t)
            });
        }

        return sampled;
    },

    normalizeToUnitSquare(points) {
        if (points.length === 0) return points;

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (const p of points) {
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        }

        const bounds = { minX, maxX, minY, maxY };
        return points.map(p => this.normalizePoint(p, bounds));
    },

    getCentroid(points) {
        const sum = points.reduce((acc, p) => ({
            x: acc.x + p.x,
            y: acc.y + p.y
        }), { x: 0, y: 0 });

        return {
            x: sum.x / points.length,
            y: sum.y / points.length
        };
    },

    computeDirectionalHistogram(points, bins = 8) {
        const histogram = new Array(bins).fill(0);

        for (let i = 1; i < points.length; i++) {
            const dx = points[i].x - points[i - 1].x;
            const dy = points[i].y - points[i - 1].y;
            let angle = Math.atan2(dy, dx);
            if (angle < 0) angle += Math.PI * 2;

            const bin = Math.floor((angle / (Math.PI * 2)) * bins) % bins;
            histogram[bin]++;
        }

        const total = histogram.reduce((a, b) => a + b, 0);
        return histogram.map(v => v / total);
    },

    computeCentroidDistanceProfile(points) {
        const centroid = this.getCentroid(points);
        const distances = points.map(p => this.distance(p, centroid));
        const maxDist = Math.max(...distances) || 1;
        return distances.map(d => d / maxDist);
    },

    cosineSimilarity(a, b) {
        let dot = 0, magA = 0, magB = 0;
        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            magA += a[i] * a[i];
            magB += b[i] * b[i];
        }
        const sqrt = Math.sqrt(magA * magB);
        return sqrt === 0 ? 0 : dot / sqrt;
    },

    correlation(a, b) {
        const n = Math.min(a.length, b.length);
        if (n === 0) return 0;

        const meanA = a.slice(0, n).reduce((s, v) => s + v, 0) / n;
        const meanB = b.slice(0, n).reduce((s, v) => s + v, 0) / n;

        let cov = 0, varA = 0, varB = 0;
        for (let i = 0; i < n; i++) {
            const da = a[i] - meanA;
            const db = b[i] - meanB;
            cov += da * db;
            varA += da * da;
            varB += db * db;
        }

        const sqrt = Math.sqrt(varA * varB);
        return sqrt === 0 ? 0 : cov / sqrt;
    },

    averageMinDistance(points1, points2) {
        let totalDist = 0;

        for (const p1 of points1) {
            let minDist = Infinity;
            for (const p2 of points2) {
                const d = this.distance(p1, p2);
                if (d < minDist) minDist = d;
            }
            totalDist += minDist;
        }

        return totalDist / points1.length;
    }
};
