export class RequiredIdError extends Error {
  constructor() {
    super('ID é obrigatório')
    this.name = 'RequiredIdError'
  }
}
