import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';
import { config } from '../shared/config.js';

export function registrationOptions(username, userId, existingCredentials) {
  return generateRegistrationOptions({
    rpName: config.rpName,
    rpID: config.rpID,
    userID: new TextEncoder().encode(userId),
    userName: username,
    userDisplayName: username,
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
    excludeCredentials: existingCredentials.map((credential) => ({ id: credential.id, transports: JSON.parse(credential.transports) })),
  });
}

export const authenticationOptions = (rpID, userCredentials) => generateAuthenticationOptions({
  rpID,
  allowCredentials: userCredentials.map((credential) => ({ id: credential.id, transports: JSON.parse(credential.transports) })),
  userVerification: 'required',
});

export const verifyRegistration = (response, expectedChallenge) => verifyRegistrationResponse({
  response,
  expectedChallenge,
  expectedOrigin: config.expectedOrigin,
  expectedRPID: config.rpID,
  requireUserVerification: true,
});

export const verifyAuthentication = (response, expectedChallenge, credential) => verifyAuthenticationResponse({
  response,
  expectedChallenge,
  expectedOrigin: config.expectedOrigin,
  expectedRPID: config.rpID,
  credential: {
    id: credential.id,
    publicKey: new Uint8Array(Buffer.from(credential.public_key, 'base64')),
    counter: credential.counter,
    transports: JSON.parse(credential.transports),
  },
  requireUserVerification: true,
});
