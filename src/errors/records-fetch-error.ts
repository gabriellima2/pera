export class RecordsFetchError extends Error {
  constructor() {
    super('Erro ao buscar registros')
    this.name = 'RecordsFetchError'
  }
}
