import { app, serverConfig } from './feats/app.js';

app.listen(serverConfig.port, () => {
  console.log(`Taller disponible en ${serverConfig.expectedOrigin} (RP ID: ${serverConfig.rpID})`);
});
