import { OTHER_SITUATION_VALUE } from '@/constants/other-situation'
import { MomentEntryDateRequiredError } from '@/errors/moment-entry-date-required-error'
import { SituationDescriptionRequiredError } from '@/errors/situation-description-required-error'
import { assertMomentEntryBusinessRules } from '@/utils/assert-moment-entry-business-rules'

describe('assertMomentEntryBusinessRules', () => {
  it('passes when situation is not "other" and rememberDate is false', () => {
    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: 'sit-1',
        situationDescription: undefined,
        rememberDate: false,
        date: undefined,
      }),
    ).not.toThrow()
  })

  it('passes when situation is "other" with non-empty description and rememberDate is true with date', () => {
    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: 'Reunião difícil',
        rememberDate: true,
        date: '2026-12-14',
      }),
    ).not.toThrow()
  })

  it('throws SituationDescriptionRequiredError when situation is "other" and description is missing or blank', () => {
    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: undefined,
        rememberDate: false,
        date: undefined,
      }),
    ).toThrow(SituationDescriptionRequiredError)

    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: OTHER_SITUATION_VALUE,
        situationDescription: '   ',
        rememberDate: false,
        date: undefined,
      }),
    ).toThrow(SituationDescriptionRequiredError)
  })

  it('throws MomentEntryDateRequiredError when rememberDate is true and date is missing or blank', () => {
    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: 'sit-1',
        situationDescription: undefined,
        rememberDate: true,
        date: undefined,
      }),
    ).toThrow(MomentEntryDateRequiredError)

    expect(() =>
      assertMomentEntryBusinessRules({
        situationId: 'sit-1',
        situationDescription: undefined,
        rememberDate: true,
        date: '   ',
      }),
    ).toThrow(MomentEntryDateRequiredError)
  })
})
