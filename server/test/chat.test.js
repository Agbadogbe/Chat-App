import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { io as connect } from 'socket.io-client';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'secret-reserve-aux-tests-automatiques';
const { createChatServer } = await import('../app.js');
const { default: User } = await import('../model/database_schema.js');

const MDP = 'mot-de-passe';
const sockets = [];
let mongo, chat, base;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
  chat = createChatServer();
  chat.httpServer.listen(0, '127.0.0.1');
  await once(chat.httpServer, 'listening');
  base = `http://127.0.0.1:${chat.httpServer.address().port}`;
});

after(async () => {
  sockets.forEach((s) => s.close());
  await chat?.io.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const post = async (path, body) => {
  const res = await fetch(base + path, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

const signIn = async (prenom) => {
  const email = `${prenom.toLowerCase()}@exemple.fr`;
  await post('/register', { nom: 'Test', prenom, email, mdp: MDP });
  return (await post('/login', { email, mdp: MDP })).body.token;
};

const open = async (token) => {
  const socket = connect(base, { auth: { token }, transports: ['websocket'], reconnection: false });
  sockets.push(socket);
  await once(socket, 'connect');
  return socket;
};

test("l'inscription ne renvoie pas le mot de passe haché et refuse les doublons", async () => {
  const compte = { nom: 'Test', prenom: 'Awa', email: 'awa@exemple.fr', mdp: MDP };
  const res = await post('/register', compte);
  assert.equal(res.status, 201);
  assert.doesNotMatch(JSON.stringify(res.body), /mdp|\$2b\$/);
  assert.equal((await post('/register', compte)).status, 409);
  assert.equal((await post('/register', { ...compte, email: 'x@exemple.fr', mdp: 'court' })).status, 400);
});

test('la connexion refuse un mauvais mot de passe et un opérateur MongoDB', async () => {
  assert.equal((await post('/login', { email: 'awa@exemple.fr', mdp: 'mauvais-mdp' })).status, 401);
  assert.equal((await post('/login', { email: { $ne: null }, mdp: MDP })).status, 400);
});

test('lire les messages demande une connexion', async () => {
  assert.equal((await fetch(`${base}/messages/general`)).status, 401);
  assert.equal((await fetch(`${base}/user/profile`)).status, 401);
});

test('le temps réel refuse une connexion sans jeton valide', async () => {
  for (const auth of [{}, { token: 'faux' }]) {
    const socket = connect(base, { auth, transports: ['websocket'], reconnection: false });
    sockets.push(socket);
    const [err] = await once(socket, 'connect_error');
    assert.equal(err.message, 'Connexion requise.');
  }
});

test("un message arrive aux membres du salon, avec le vrai nom de l'auteur, et reste lisible", async () => {
  const [tokenBintou, tokenCodjo] = [await signIn('Bintou'), await signIn('Codjo')];
  const [bintou, codjo] = [await open(tokenBintou), await open(tokenCodjo)];
  bintou.emit('join room', 'general');
  codjo.emit('join room', 'general');
  const recu = once(codjo, 'chat message');
  // Laisse le serveur traiter l'entrée de Codjo avant l'envoi.
  await fetch(`${base}/`);
  bintou.emit('chat message', { room: 'general', message: 'Bonjour', username: 'Codjo Test' });
  const [message] = await recu;
  assert.equal(message.message, 'Bonjour');
  assert.equal(message.username, 'Bintou Test');

  const res = await fetch(`${base}/messages/general`, { headers: { authorization: `Bearer ${tokenCodjo}` } });
  assert.deepEqual((await res.json()).map((m) => m.message), ['Bonjour']);
});

test('un salon créé apparaît chez tout le monde', async () => {
  const [a, b] = [await open(await signIn('Dossi')), await open(await signIn('Essi'))];
  const attendu = new Promise((resolve) => {
    b.on('available rooms', (rooms) => rooms.includes('projets') && resolve(rooms));
  });
  a.emit('create room', 'projets');
  assert.ok((await attendu).includes('general'));
});
