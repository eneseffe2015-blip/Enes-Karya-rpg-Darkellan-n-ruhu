
import React, { useState, useEffect, useCallback } from 'react';
import { Character, Boss, GameState, Turn, DialogueLine } from './types';
import { INITIAL_CHARACTERS, TOTAL_BOSSES } from './constants';
import { generateBosses, generateDialogue } from './services/geminiService';
import TransitionScreen from './components/TransitionScreen';
import DialogueBox from './components/DialogueBox';

const HealthBar: React.FC<{ current: number; max: number; color: string }> = ({ current, max, color }) => {
    const percentage = Math.max(0, (current / max) * 100);
    return (
        <div className="w-full bg-gray-700 rounded-full h-4 border border-gray-600">
            <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
        </div>
    );
};

const CharacterCard: React.FC<{ character: Character; onAttack: () => void; onSpecial: () => void; isTurn: boolean; defenseBuff: boolean }> = ({ character, onAttack, onSpecial, isTurn, defenseBuff }) => {
    const canAct = isTurn && character.hp > 0;
    return (
        <div className={`relative p-4 bg-gray-800 rounded-lg border-2 transition-all duration-300 ${canAct ? 'border-yellow-400 shadow-lg shadow-yellow-400/20' : 'border-gray-700 opacity-70'}`}>
            {defenseBuff && <div className="absolute top-2 right-2 text-blue-300" title="Savunma Güçlendirmesi">🛡️</div>}
             {character.hp <= 0 && <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center text-red-500 text-2xl font-bold font-cinzel">DEFEATED</div>}
            <img src={character.imageUrl} alt={character.name} className="w-24 h-32 object-cover rounded-md mx-auto mb-2" />
            <h3 className="text-center font-bold text-lg text-white font-cinzel">{character.name}</h3>
            <HealthBar current={character.hp} max={character.maxHp} color="bg-green-500" />
            <p className="text-center text-sm text-gray-400 my-1">{character.hp} / {character.maxHp}</p>
            <div className="mt-2 flex flex-col gap-1">
                <button onClick={onAttack} disabled={!canAct} className="w-full bg-red-600 text-white px-2 py-1 rounded disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-red-700 transition">Saldır</button>
                <button onClick={onSpecial} disabled={!canAct || character.specialAbility.currentCooldown > 0} className="w-full bg-blue-600 text-white px-2 py-1 rounded disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-blue-700 transition">
                    {character.specialAbility.name} {character.specialAbility.currentCooldown > 0 ? `(${character.specialAbility.currentCooldown})` : ''}
                </button>
            </div>
        </div>
    );
};

export default function App() {
    const [gameState, setGameState] = useState<GameState>(GameState.LOADING);
    const [characters, setCharacters] = useState<Character[]>(JSON.parse(JSON.stringify(INITIAL_CHARACTERS)));
    const [allBosses, setAllBosses] = useState<Boss[]>([]);
    const [currentBossIndex, setCurrentBossIndex] = useState(0);
    const [currentBoss, setCurrentBoss] = useState<Boss | null>(null);
    const [turn, setTurn] = useState<Turn>(Turn.PLAYER);
    const [combatLog, setCombatLog] = useState<string[]>([]);
    const [dialogue, setDialogue] = useState<DialogueLine[]>([]);
    const [defenseBuffTurns, setDefenseBuffTurns] = useState(0);

    const setupNewBoss = useCallback((bossIndex: number) => {
        const boss = allBosses[bossIndex];
        if (boss) {
            setCurrentBoss({ ...boss });
            setCharacters(prev => prev.map(c => ({...c, hp: c.maxHp, specialAbility: {...c.specialAbility, currentCooldown: 0}})));
            setCombatLog([`Karşına ${boss.name} çıktı!`]);
            setDefenseBuffTurns(0);
        }
    }, [allBosses]);

    useEffect(() => {
        const initializeGame = async () => {
            const bosses = await generateBosses(TOTAL_BOSSES);
            setAllBosses(bosses);
            setGameState(GameState.START_SCREEN);
        };
        initializeGame();
    }, []);

    useEffect(() => {
        if (gameState === GameState.COMBAT && turn === Turn.BOSS && currentBoss && currentBoss.hp > 0) {
            const bossTurn = setTimeout(() => {
                const aliveCharacters = characters.filter(c => c.hp > 0);
                if (aliveCharacters.length > 0) {
                    const target = aliveCharacters[Math.floor(Math.random() * aliveCharacters.length)];
                    let damage = Math.floor(currentBoss.attackPower * (0.8 + Math.random() * 0.4)); // 80-120% damage
                    if (defenseBuffTurns > 0) {
                        damage = Math.floor(damage * 0.5); // 50% damage reduction
                    }

                    setCharacters(prev => prev.map(c => c.id === target.id ? { ...c, hp: Math.max(0, c.hp - damage) } : c));
                    setCombatLog(prev => [...prev, `${currentBoss.name}, ${target.name} adlı karaktere ${damage} hasar verdi.`]);
                }
                setTurn(Turn.PLAYER);
                setCharacters(prev => prev.map(c => {
                    const newCooldown = Math.max(0, c.specialAbility.currentCooldown - 1);
                    return {...c, specialAbility: {...c.specialAbility, currentCooldown: newCooldown}};
                }));
                if (defenseBuffTurns > 0) {
                    setDefenseBuffTurns(prev => prev - 1);
                }
            }, 1500);
            return () => clearTimeout(bossTurn);
        }
    }, [turn, gameState, characters, currentBoss, defenseBuffTurns]);

    useEffect(() => {
        if (gameState !== GameState.COMBAT) return;

        if (currentBoss && currentBoss.hp <= 0) {
            setGameState(GameState.BOSS_DEFEATED);
        } else {
            const aliveCharacters = characters.filter(c => c.hp > 0);
            if (aliveCharacters.length === 0) {
                setGameState(GameState.GAME_OVER);
            }
        }
    }, [characters, currentBoss, gameState]);

    const handleStartGame = async () => {
        setupNewBoss(0);
        setCurrentBossIndex(0);
        const introDialogue = await generateDialogue("The heroes are about to face the first soul fragment of Darkella. They are steeling themselves for the battle ahead.");
        setDialogue(introDialogue);
        setGameState(GameState.DIALOGUE);
    };
    
    const handleDialogueFinish = () => {
        setGameState(GameState.COMBAT);
    };

    const handlePlayerAction = (attacker: Character, action: 'attack' | 'special') => {
        if (turn !== Turn.PLAYER || !currentBoss) return;

        let logMessages: string[] = [];

        if (action === 'attack') {
            const damage = attacker.attackPower;
            setCurrentBoss(prev => prev ? { ...prev, hp: Math.max(0, prev.hp - damage) } : null);
            logMessages.push(`${attacker.name}, ${currentBoss.name}'a ${damage} hasar verdi.`);
        } else {
             // Special abilities
            const special = attacker.specialAbility;
            setCharacters(prev => prev.map(c => c.id === attacker.id ? {...c, specialAbility: {...c.specialAbility, currentCooldown: special.cooldown }} : c));
            
            switch(attacker.name) {
                case "Enes Efe":
                    const specialDamage = Math.floor(attacker.attackPower * 2.5);
                    setCurrentBoss(prev => prev ? { ...prev, hp: Math.max(0, prev.hp - specialDamage) } : null);
                    logMessages.push(`${attacker.name}, ${special.name} kullanarak ${currentBoss.name}'a ${specialDamage} hasar verdi!`);
                    break;
                case "Karya":
                    const healAmount = 40;
                    setCharacters(prev => prev.map(c => ({...c, hp: Math.min(c.maxHp, c.hp + healAmount)})));
                    logMessages.push(`${attacker.name}, ${special.name} kullanarak tüm takımı ${healAmount} iyileştirdi!`);
                    break;
                case "Uygar":
                    setDefenseBuffTurns(3); // Activates for this turn and 2 more boss turns
                    logMessages.push(`${attacker.name}, ${special.name} kullanarak takımı koruma altına aldı!`);
                    break;
                case "Temple Guardian":
                    const stunDamage = Math.floor(attacker.attackPower * 1.5);
                    setCurrentBoss(prev => prev ? { ...prev, hp: Math.max(0, prev.hp - stunDamage) } : null);
                    // For simplicity, we'll just log the stun effect. True turn skipping would be more complex.
                    logMessages.push(`${attacker.name}, ${special.name} ile ${currentBoss.name}'ı ${stunDamage} hasarla sarstı!`);
                    break;
            }
        }

        setCombatLog(prev => [...prev, ...logMessages]);
        setTurn(Turn.BOSS);
    };

    const handleNextBoss = async () => {
        const nextIndex = currentBossIndex + 1;
        if (nextIndex >= TOTAL_BOSSES) {
            setGameState(GameState.VICTORY);
            return;
        }

        setCurrentBossIndex(nextIndex);
        setupNewBoss(nextIndex);

        if ((nextIndex + 1) % 3 === 0) { // Chapter complete every 3 bosses
            setGameState(GameState.CHAPTER_COMPLETE);
        } else {
            const nextDialogue = await generateDialogue(`The heroes defeated a boss and are now facing the next one: ${allBosses[nextIndex].name}.`);
            setDialogue(nextDialogue);
            setGameState(GameState.DIALOGUE);
        }
    };
    
    const handleContinueAfterChapter = async () => {
        const nextDialogue = await generateDialogue(`The heroes start a new chapter, facing ${allBosses[currentBossIndex].name}.`);
        setDialogue(nextDialogue);
        setGameState(GameState.DIALOGUE);
    };

    const handleRetry = () => {
        setupNewBoss(currentBossIndex);
        setGameState(GameState.COMBAT);
    };


    const renderContent = () => {
        switch (gameState) {
            case GameState.LOADING:
                return <div className="text-white text-3xl font-cinzel">Yükleniyor...</div>;
            case GameState.START_SCREEN:
                return (
                    <div className="text-center">
                        <h1 className="text-6xl font-bold text-purple-300 mb-4 font-cinzel">Enes Efe & Karya</h1>
                        <h2 className="text-4xl text-gray-400 mb-8 font-cinzel">Darkella'nın Ruhu</h2>
                        <button onClick={handleStartGame} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-10 rounded-lg text-xl transition-transform transform hover:scale-105">Oyuna Başla</button>
                    </div>
                );
            case GameState.DIALOGUE:
                return <DialogueBox dialogue={dialogue} onFinished={handleDialogueFinish} />;
            case GameState.COMBAT:
                if (!currentBoss) return null;
                return (
                    <div className="w-full max-w-7xl mx-auto p-4 flex flex-col h-full">
                        {/* Boss Area */}
                        <div className="flex-grow flex flex-col items-center justify-center p-4">
                             <div className="text-center w-full max-w-md">
                                <h2 className="text-4xl text-red-400 font-cinzel">{currentBoss.name}</h2>
                                <p className="text-gray-400 italic mb-4">{currentBoss.description}</p>
                                <img src={currentBoss.imageUrl} alt={currentBoss.name} className="w-48 h-48 object-cover rounded-full mx-auto mb-4 border-4 border-red-800" />
                                <HealthBar current={currentBoss.hp} max={currentBoss.maxHp} color="bg-red-500" />
                                <p className="text-center text-lg text-gray-300 my-1">{currentBoss.hp} / {currentBoss.maxHp}</p>
                            </div>
                        </div>

                        {/* Player Area */}
                        <div className="grid grid-cols-4 gap-4 mb-4">
                            {characters.map(char => (
                                <CharacterCard 
                                    key={char.id} 
                                    character={char} 
                                    onAttack={() => handlePlayerAction(char, 'attack')}
                                    onSpecial={() => handlePlayerAction(char, 'special')}
                                    isTurn={turn === Turn.PLAYER}
                                    defenseBuff={defenseBuffTurns > 0}
                                />
                            ))}
                        </div>
                         
                        {/* Combat Log */}
                        <div className="h-32 bg-gray-900 rounded p-2 overflow-y-auto border border-gray-700">
                            {combatLog.slice(-5).map((msg, i) => <p key={i} className="text-gray-300">{msg}</p>)}
                        </div>
                    </div>
                );
            case GameState.BOSS_DEFEATED:
                return <TransitionScreen title="Zafer!" message={`${currentBoss?.name} yenildi!`} buttonText="İlerle" onContinue={handleNextBoss} />;
            case GameState.CHAPTER_COMPLETE:
                const chapter = (currentBossIndex + 1) / 3;
                return <TransitionScreen title={`Bölüm ${chapter} Tamamlandı!`} message="Kahramanlar güçlenerek yollarına devam ediyor." buttonText="Devam Et" onContinue={handleContinueAfterChapter} />;
            case GameState.GAME_OVER:
                return <TransitionScreen title="Oyun Bitti" message="Kahramanlar yenildi. Darkella'nın ruhu galip geldi." buttonText="Tekrar Dene" onContinue={handleRetry} />;
            case GameState.VICTORY:
                return <TransitionScreen title="Nihai Zafer!" message="Darkella'nın ruhunu tamamen yok ettin ve diyara barışı getirdin!" buttonText="Yeni Oyun" onContinue={() => setGameState(GameState.START_SCREEN)} />;
            default:
                return null;
        }
    };

    return (
        <main className="bg-gray-900 text-white min-h-screen flex items-center justify-center p-4" style={{
            backgroundImage: `radial-gradient(circle at center, rgba(31, 25, 46, 0.95) 0%, rgba(17, 24, 39, 1) 100%)`,
        }}>
            {renderContent()}
        </main>
    );
}
