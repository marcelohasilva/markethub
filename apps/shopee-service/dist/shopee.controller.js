"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopeeController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const shopee_messages_1 = require("./shopee.messages");
const shopee_service_1 = require("./shopee.service");
let ShopeeController = class ShopeeController {
    constructor(shopeeService) {
        this.shopeeService = shopeeService;
    }
    generateAffiliateLink(request) {
        if (!request?.productUrl || !request?.trackingId) {
            throw new microservices_1.RpcException('Produto e trackingId são obrigatórios.');
        }
        return this.shopeeService.generateAffiliateLink(request.productUrl, request.trackingId);
    }
    getConversions(request) {
        const startDate = new Date(request?.startDate);
        const endDate = new Date(request?.endDate);
        if (!request?.startDate ||
            !request?.endDate ||
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate > endDate) {
            throw new microservices_1.RpcException('Período de conversões inválido.');
        }
        return this.shopeeService.getConversions(startDate, endDate);
    }
};
exports.ShopeeController = ShopeeController;
__decorate([
    (0, microservices_1.MessagePattern)(shopee_messages_1.SHOPEE_PATTERNS.GENERATE_AFFILIATE_LINK),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ShopeeController.prototype, "generateAffiliateLink", null);
__decorate([
    (0, microservices_1.MessagePattern)(shopee_messages_1.SHOPEE_PATTERNS.GET_CONVERSIONS),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ShopeeController.prototype, "getConversions", null);
exports.ShopeeController = ShopeeController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [shopee_service_1.ShopeeService])
], ShopeeController);
