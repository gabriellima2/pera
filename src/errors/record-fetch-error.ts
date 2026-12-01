export class RecordFetchError extends Error {
  constructor() {
    super('Erro ao buscar registro')
    this.name = 'RecordFetchError'
  }
}
