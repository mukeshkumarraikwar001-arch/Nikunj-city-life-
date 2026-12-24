#pragma once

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
    float WalkSpeed = 600.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Movement")
    float SprintSpeed = 1000.0f;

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
