"use strict";
// src/shared/utils/pagination.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginate = paginate;
exports.parsePagination = parsePagination;
function paginate(data, total, page, limit) {
    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}
function parsePagination(query) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    return { page, limit, skip: (page - 1) * limit };
}
