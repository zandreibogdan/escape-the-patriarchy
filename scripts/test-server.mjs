import {createServer,preview} from 'vite'

export default async function setup() {
  const options = {host:'127.0.0.1',port:5187,strictPort:true}
  if (process.env.TEST_PRODUCTION === '1') {
    const server = await preview({preview:options})
    return () => new Promise((resolve,reject) => server.httpServer.close(err=>err?reject(err):resolve()))
  }
  const server = await createServer({server:options})
  await server.listen()
  return () => server.close()
}
