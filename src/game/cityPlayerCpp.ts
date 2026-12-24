export function formatCityPlayerHeader(walkSpeed: number, sprintSpeed: number): string {
  const w = walkSpeed.toFixed(1);
  const s = sprintSpeed.toFixed(1);
  return `#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "CityPlayer.generated.h"

UCLASS()
class CITYLIFE_API ACityPlayer : public ACharacter
{
    GENERATED_BODY()

public:
    ACityPlayer();

protected:
    virtual void BeginPlay() override;

public:
    virtual void Tick(float DeltaTime) override;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Movement")
    float WalkSpeed = ${w}f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Movement")
    float SprintSpeed = ${s}f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Gameplay")
    int32 Coins = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Gameplay")
    bool IsGamePaused = false;

    UFUNCTION(BlueprintCallable, Category = "Gameplay")
    void StartGame();

    UFUNCTION(BlueprintCallable, Category = "Gameplay")
    void PauseGame();

    UFUNCTION(BlueprintCallable, Category = "Gameplay")
    void RestartGame();

    UFUNCTION(BlueprintCallable, Category = "Gameplay")
    void CollectCoin();

private:
    FVector SpawnLocation = FVector::ZeroVector;
    FRotator SpawnRotation = FRotator::ZeroRotator;
    bool bIsSprinting = false;
};
`;
}

export function formatCityPlayerCpp(): string {
  return `#include "CityPlayer.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"

ACityPlayer::ACityPlayer()
{
    PrimaryActorTick.bCanEverTick = true;

    bUseControllerRotationYaw = false;
    GetCharacterMovement()->bOrientRotationToMovement = true;
    GetCharacterMovement()->RotationRate = FRotator(0.0f, 540.0f, 0.0f);
    GetCharacterMovement()->JumpZVelocity = 560.0f;
    GetCharacterMovement()->AirControl = 0.35f;
    GetCharacterMovement()->MaxWalkSpeed = WalkSpeed;
}

void ACityPlayer::BeginPlay()
{
    Super::BeginPlay();

    SpawnLocation = GetActorLocation();
    SpawnRotation = GetActorRotation();
    GetCharacterMovement()->MaxWalkSpeed = WalkSpeed;
    StartGame();
}

void ACityPlayer::Tick(float DeltaTime)
{
    Super::Tick(DeltaTime);

    if (IsGamePaused)
    {
        return;
    }

    if (APlayerController* PC = Cast<APlayerController>(GetController()))
    {
        bIsSprinting = PC->IsInputKeyDown(EKeys::LeftShift)
                    || PC->IsInputKeyDown(EKeys::RightShift);
    }

    const float TargetSpeed = bIsSprinting ? SprintSpeed : WalkSpeed;
    GetCharacterMovement()->MaxWalkSpeed = FMath::FInterpTo(
        GetCharacterMovement()->MaxWalkSpeed,
        TargetSpeed,
        DeltaTime,
        10.0f
    );
}

void ACityPlayer::StartGame()
{
    IsGamePaused = false;
    UGameplayStatics::SetGamePaused(GetWorld(), false);

    if (APlayerController* PC = Cast<APlayerController>(GetController()))
    {
        PC->SetInputMode(FInputModeGameOnly());
        PC->bShowMouseCursor = false;
    }
}

void ACityPlayer::PauseGame()
{
    IsGamePaused = !IsGamePaused;
    UGameplayStatics::SetGamePaused(GetWorld(), IsGamePaused);

    if (APlayerController* PC = Cast<APlayerController>(GetController()))
    {
        if (IsGamePaused)
        {
            PC->SetInputMode(FInputModeGameAndUI());
            PC->bShowMouseCursor = true;
        }
        else
        {
            PC->SetInputMode(FInputModeGameOnly());
            PC->bShowMouseCursor = false;
        }
    }
}

void ACityPlayer::RestartGame()
{
    Coins = 0;
    bIsSprinting = false;
    IsGamePaused = false;

    SetActorLocationAndRotation(
        SpawnLocation,
        SpawnRotation,
        false,
        nullptr,
        ETeleportType::TeleportPhysics
    );
    GetCharacterMovement()->StopMovementImmediately();
    GetCharacterMovement()->MaxWalkSpeed = WalkSpeed;

    UGameplayStatics::SetGamePaused(GetWorld(), false);
}

void ACityPlayer::CollectCoin()
{
    if (IsGamePaused)
    {
        return;
    }

    Coins += 1;
}
`;
}
