export class MomentEntryDateRequiredError extends Error {
  constructor() {
    super('Data é obrigatória')
    this.name = 'MomentEntryDateRequiredError'
  }
}
