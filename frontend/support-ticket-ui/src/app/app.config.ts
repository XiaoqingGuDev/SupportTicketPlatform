import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { 
  provideHttpClient,
  withInterceptors,
  HttpInterceptorFn
 } from '@angular/common/http';

import { routes } from './app.routes';

const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('st_token');

  if (!token) {
    return next(req);
  }

  const reqWithToken = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(reqWithToken);
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([tokenInterceptor]))
  ]
};
