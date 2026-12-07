import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PurchaseItemDto, UseItemDto } from './dto/shop.dto';
import { ShopService } from './shop.service';

@Controller('shop')
@UseGuards(JwtAuthGuard)
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get()
  async getShopData(@Request() req: { user: { username: string } }) {
    return this.shopService.getShopData(req.user.username);
  }

  @Get('items')
  getItems() {
    return this.shopService.getItems();
  }

  @Post('purchase')
  async purchaseItem(
    @Request() req: { user: { username: string } },
    @Body() dto: PurchaseItemDto,
  ) {
    return this.shopService.purchaseItem(
      req.user.username,
      dto.itemId,
      dto.quantity,
    );
  }

  @Post('use')
  async useItem(
    @Request() req: { user: { username: string } },
    @Body() dto: UseItemDto,
  ) {
    return this.shopService.useItem(req.user.username, dto.itemId);
  }

  @Post('daily-claim')
  async claimDaily(@Request() req: { user: { username: string } }) {
    return this.shopService.claimDaily(req.user.username);
  }
}
