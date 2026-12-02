export class SituationDescriptionRequiredError extends Error {
  constructor() {
    super('Descrição da situação é obrigatória')
    this.name = 'SituationDescriptionRequiredError'
  }
}
