import { SignOutConfirmationBottomSheet } from '@/components/auth/sign-out-confirmation-bottom-sheet'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

export function SignOutButton() {
  const [isSignOutSheetVisible, setIsSignOutSheetVisible] = useState(false)

  return (
    <>
      <Button
        label="Sair da conta"
        variant="danger"
        onPress={() => setIsSignOutSheetVisible(true)}
      />
      {isSignOutSheetVisible && (
        <SignOutConfirmationBottomSheet
          isVisible={isSignOutSheetVisible}
          onClose={() => setIsSignOutSheetVisible(false)}
        />
      )}
    </>
  )
}
