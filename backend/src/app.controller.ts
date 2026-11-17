import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getRoot() {
    return {
      status: 'ok',
      name: 'Tastor API',
      message: 'Servidor backend activo',
    };
  }

  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}

