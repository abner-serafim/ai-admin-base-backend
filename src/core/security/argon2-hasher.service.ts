import { Injectable } from '@nestjs/common';
import { HasherService } from './hasher.service';

@Injectable()
export class Argon2HasherService extends HasherService {}
