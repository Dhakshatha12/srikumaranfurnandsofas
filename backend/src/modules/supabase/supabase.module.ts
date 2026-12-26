import { Global, Module } from '@nestjs/common';
import { loadBackendEnv } from '../../config/env';
import { BACKEND_ENV, DATA_REPOSITORY, TOKEN_VERIFIER } from './repository.interface';
import { StubRepository } from './stub.repository';
import { SupabaseRepository } from './supabase.repository';

@Global()
@Module({
  providers: [
    {
      provide: BACKEND_ENV,
      useFactory: () => loadBackendEnv(),
    },
    {
      provide: DATA_REPOSITORY,
      useFactory: () => {
        const env = loadBackendEnv();
        if (env.dataSource === 'supabase' && env.supabaseUrl && env.supabaseSecretKey) {
          return new SupabaseRepository(env.supabaseUrl, env.supabasePublishableKey, env.supabaseSecretKey);
        }
        return new StubRepository();
      },
    },
    {
      provide: TOKEN_VERIFIER,
      inject: [DATA_REPOSITORY],
      useFactory: (repo: StubRepository | SupabaseRepository) => {
        if (repo instanceof SupabaseRepository) {
          return (token: string) => repo.verifyAccessToken(token);
        }
        return null;
      },
    },
  ],
  exports: [BACKEND_ENV, DATA_REPOSITORY, TOKEN_VERIFIER],
})
export class SupabaseModule {}
