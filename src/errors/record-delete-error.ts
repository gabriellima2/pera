export class RecordDeleteError extends Error {
  constructor() {
    super('Erro ao deletar registro')
    this.name = 'RecordDeleteError'
  }
}
