import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.function.IntSupplier;

public final class LudoEngine {
    public enum PlayerColor {
        RED, GREEN, YELLOW, BLUE
    }

    public enum GameMode {
        PASS_AND_PLAY, COMPUTER
    }

    public enum PlayerType {
        HUMAN, COMPUTER
    }

    public enum TokenStatus {
        YARD, ACTIVE, HOME_PATH, FINISHED
    }

    public enum GameStatus {
        IDLE, PLAYING, PAUSED, FINISHED
    }

    public record Position(int row, int col) {
    }

    public static final class Token {
        private final String id;
        private final PlayerColor color;
        private int currentStep;
        private Position position;
        private TokenStatus status;

        private Token(String id, PlayerColor color, Position position) {
            this.id = id;
            this.color = color;
            this.currentStep = -1;
            this.position = position;
            this.status = TokenStatus.YARD;
        }

        public String id() {
            return id;
        }

        public PlayerColor color() {
            return color;
        }

        public int currentStep() {
            return currentStep;
        }

        public Position position() {
            return position;
        }

        public TokenStatus status() {
            return status;
        }

        public boolean finished() {
            return status == TokenStatus.FINISHED;
        }
    }

    public static final class Player {
        private final String id;
        private String name;
        private final PlayerColor color;
        private final PlayerType type;
        private final List<Token> tokens;

        private Player(PlayerColor color, PlayerType type) {
            this.id = "player-" + color.name().toLowerCase();
            this.name = defaultName(color, type);
            this.color = color;
            this.type = type;
            this.tokens = createTokens(color);
        }

        public String id() {
            return id;
        }

        public String name() {
            return name;
        }

        public void setName(String name) {
            if (name != null && !name.isBlank()) {
                this.name = name.trim();
            }
        }

        public PlayerColor color() {
            return color;
        }

        public PlayerType type() {
            return type;
        }

        public List<Token> tokens() {
            return Collections.unmodifiableList(tokens);
        }

        public int finishedTokenCount() {
            return (int) tokens.stream().filter(Token::finished).count();
        }
    }

    public record MoveResult(
            boolean moved,
            boolean captured,
            String capturedTokenId,
            boolean extraTurn,
            boolean winnerDeclared,
            String message
    ) {
    }

    private static final int TOKEN_COUNT = 4;
    private static final int COMMON_PATH_LENGTH = 52;
    private static final Position[] BASE_PATH = {
            new Position(6, 1), new Position(6, 2), new Position(6, 3),
            new Position(6, 4), new Position(6, 5), new Position(5, 6),
            new Position(4, 6), new Position(3, 6), new Position(2, 6),
            new Position(1, 6), new Position(0, 6), new Position(0, 7),
            new Position(0, 8), new Position(1, 8), new Position(2, 8),
            new Position(3, 8), new Position(4, 8), new Position(5, 8),
            new Position(6, 9), new Position(6, 10), new Position(6, 11),
            new Position(6, 12), new Position(6, 13), new Position(6, 14),
            new Position(7, 14), new Position(8, 14), new Position(8, 13),
            new Position(8, 12), new Position(8, 11), new Position(8, 10),
            new Position(8, 9), new Position(9, 8), new Position(10, 8),
            new Position(11, 8), new Position(12, 8), new Position(13, 8),
            new Position(14, 8), new Position(14, 7), new Position(14, 6),
            new Position(13, 6), new Position(12, 6), new Position(11, 6),
            new Position(10, 6), new Position(9, 6), new Position(8, 5),
            new Position(8, 4), new Position(8, 3), new Position(8, 2),
            new Position(8, 1), new Position(8, 0), new Position(7, 0),
            new Position(6, 0)
    };
    private static final Set<Integer> SAFE_INDICES = Set.of(0, 8, 13, 21, 26, 34, 39, 47);
    private static final Map<PlayerColor, Integer> START_INDEX = new EnumMap<>(PlayerColor.class);
    private static final Map<PlayerColor, List<Position>> YARDS = new EnumMap<>(PlayerColor.class);
    private static final Map<PlayerColor, List<Position>> HOME_PATHS = new EnumMap<>(PlayerColor.class);

    static {
        START_INDEX.put(PlayerColor.RED, 0);
        START_INDEX.put(PlayerColor.GREEN, 13);
        START_INDEX.put(PlayerColor.YELLOW, 26);
        START_INDEX.put(PlayerColor.BLUE, 39);

        YARDS.put(PlayerColor.RED, List.of(
                new Position(2, 2), new Position(2, 4),
                new Position(4, 2), new Position(4, 4)
        ));
        YARDS.put(PlayerColor.GREEN, List.of(
                new Position(2, 10), new Position(2, 12),
                new Position(4, 10), new Position(4, 12)
        ));
        YARDS.put(PlayerColor.YELLOW, List.of(
                new Position(10, 10), new Position(10, 12),
                new Position(12, 10), new Position(12, 12)
        ));
        YARDS.put(PlayerColor.BLUE, List.of(
                new Position(10, 2), new Position(10, 4),
                new Position(12, 2), new Position(12, 4)
        ));

        HOME_PATHS.put(PlayerColor.RED, List.of(
                new Position(7, 1), new Position(7, 2), new Position(7, 3),
                new Position(7, 4), new Position(7, 5), new Position(7, 6)
        ));
        HOME_PATHS.put(PlayerColor.GREEN, List.of(
                new Position(1, 7), new Position(2, 7), new Position(3, 7),
                new Position(4, 7), new Position(5, 7), new Position(6, 7)
        ));
        HOME_PATHS.put(PlayerColor.YELLOW, List.of(
                new Position(7, 13), new Position(7, 12), new Position(7, 11),
                new Position(7, 10), new Position(7, 9), new Position(7, 8)
        ));
        HOME_PATHS.put(PlayerColor.BLUE, List.of(
                new Position(13, 7), new Position(12, 7), new Position(11, 7),
                new Position(10, 7), new Position(9, 7), new Position(8, 7)
        ));
    }

    private final Random random = new Random();
    private final List<Player> players = new ArrayList<>();
    private PlayerColor currentPlayer = PlayerColor.RED;
    private Integer diceValue;
    private boolean diceRolled;
    private int consecutiveSixCount;
    private int turnNumber = 1;
    private GameStatus status = GameStatus.IDLE;
    private PlayerColor winner;

    public void start(GameMode mode) {
        players.clear();
        players.add(new Player(PlayerColor.RED, PlayerType.HUMAN));
        players.add(new Player(PlayerColor.GREEN, mode == GameMode.COMPUTER ? PlayerType.COMPUTER : PlayerType.HUMAN));

        if (mode == GameMode.PASS_AND_PLAY) {
            players.add(new Player(PlayerColor.YELLOW, PlayerType.HUMAN));
            players.add(new Player(PlayerColor.BLUE, PlayerType.HUMAN));
        }

        currentPlayer = PlayerColor.RED;
        diceValue = null;
        diceRolled = false;
        consecutiveSixCount = 0;
        turnNumber = 1;
        winner = null;
        status = GameStatus.PLAYING;
    }

    public int rollDice() {
        return rollDice(() -> random.nextInt(6) + 1);
    }

    public int rollDice(IntSupplier diceSupplier) {
        int value = diceSupplier.getAsInt();
        rollDice(value);
        return value;
    }

    public void rollDice(int value) {
        if (value < 1 || value > 6) {
            throw new IllegalArgumentException("Dice value must be between 1 and 6.");
        }
        if (status != GameStatus.PLAYING || diceRolled || winner != null) {
            return;
        }

        diceValue = value;
        diceRolled = true;
        consecutiveSixCount = value == 6 ? consecutiveSixCount + 1 : 0;

        if (consecutiveSixCount > 2 || validTokenIds().isEmpty()) {
            boolean keepTurn = value == 6 && consecutiveSixCount <= 2 && !validTokenIds().isEmpty();
            endTurn(keepTurn);
        }
    }

    public List<String> validTokenIds() {
        if (!diceRolled || diceValue == null || status != GameStatus.PLAYING) {
            return List.of();
        }

        return currentPlayer().tokens.stream()
                .filter(this::canMove)
                .map(Token::id)
                .toList();
    }

    public MoveResult move(String tokenId) {
        if (!validTokenIds().contains(tokenId)) {
            return new MoveResult(false, false, null, false, false, "Invalid token move.");
        }

        Token token = tokenById(tokenId).orElseThrow();
        int targetStep = token.status == TokenStatus.YARD ? 0 : token.currentStep + diceValue;
        applyTokenStep(token, targetStep);

        Optional<Token> captured = captureTokenIfAllowed(token);
        captured.ifPresent(this::sendToYard);

        if (currentPlayer().finishedTokenCount() == TOKEN_COUNT) {
            winner = currentPlayer;
            status = GameStatus.FINISHED;
            return new MoveResult(true, captured.isPresent(), captured.map(Token::id).orElse(null), false, true, currentPlayer().name + " wins.");
        }

        boolean extraTurn = diceValue == 6 || captured.isPresent();
        endTurn(extraTurn);

        return new MoveResult(
                true,
                captured.isPresent(),
                captured.map(Token::id).orElse(null),
                extraTurn,
                false,
                captured.map(value -> tokenId + " captured " + value.id()).orElse(tokenId + " moved.")
        );
    }

    public void pause() {
        if (status == GameStatus.PLAYING) {
            status = GameStatus.PAUSED;
        }
    }

    public void resume() {
        if (status == GameStatus.PAUSED) {
            status = GameStatus.PLAYING;
        }
    }

    public List<Player> players() {
        return Collections.unmodifiableList(players);
    }

    public PlayerColor currentPlayerColor() {
        return currentPlayer;
    }

    public Integer diceValue() {
        return diceValue;
    }

    public int turnNumber() {
        return turnNumber;
    }

    public GameStatus status() {
        return status;
    }

    public PlayerColor winner() {
        return winner;
    }

    private boolean canMove(Token token) {
        if (token.color != currentPlayer || token.finished() || diceValue == null) {
            return false;
        }

        if (token.status == TokenStatus.YARD) {
            return diceValue == 6 && !hasOpponentBlock(positionForStep(token.color, 0), token.color);
        }

        int targetStep = token.currentStep + diceValue;
        int finalStep = finalStep(token.color);

        return targetStep <= finalStep && !pathHasOpponentBlock(token, targetStep);
    }

    private boolean pathHasOpponentBlock(Token token, int targetStep) {
        for (int step = token.currentStep + 1; step <= targetStep; step++) {
            if (step >= COMMON_PATH_LENGTH) {
                continue;
            }
            if (hasOpponentBlock(positionForStep(token.color, step), token.color)) {
                return true;
            }
        }

        return false;
    }

    private boolean hasOpponentBlock(Position position, PlayerColor movingColor) {
        return players.stream()
                .filter(player -> player.color != movingColor)
                .anyMatch(player -> player.tokens.stream()
                        .filter(token -> token.status == TokenStatus.ACTIVE)
                        .filter(token -> Objects.equals(token.position, position))
                        .filter(token -> !isSafePosition(token.position))
                        .count() >= 2);
    }

    private Optional<Token> captureTokenIfAllowed(Token mover) {
        if (mover.status != TokenStatus.ACTIVE || isSafePosition(mover.position)) {
            return Optional.empty();
        }

        List<Token> opponents = players.stream()
                .filter(player -> player.color != mover.color)
                .flatMap(player -> player.tokens.stream())
                .filter(token -> token.status == TokenStatus.ACTIVE)
                .filter(token -> Objects.equals(token.position, mover.position))
                .filter(token -> !isSafePosition(token.position))
                .toList();

        return opponents.size() == 1 ? Optional.of(opponents.get(0)) : Optional.empty();
    }

    private void sendToYard(Token token) {
        List<Position> yard = YARDS.get(token.color);
        int index = Math.max(0, Integer.parseInt(token.id.substring(token.id.lastIndexOf('-') + 1)) - 1);
        token.currentStep = -1;
        token.position = yard.get(index % yard.size());
        token.status = TokenStatus.YARD;
    }

    private void applyTokenStep(Token token, int step) {
        token.currentStep = step;
        token.position = positionForStep(token.color, step);
        token.status = step == finalStep(token.color)
                ? TokenStatus.FINISHED
                : step >= COMMON_PATH_LENGTH ? TokenStatus.HOME_PATH : TokenStatus.ACTIVE;
    }

    private void endTurn(boolean keepTurn) {
        diceValue = null;
        diceRolled = false;

        if (keepTurn) {
            return;
        }

        consecutiveSixCount = 0;
        int index = currentPlayerIndex();
        currentPlayer = players.get((index + 1) % players.size()).color;
        turnNumber++;
    }

    private Player currentPlayer() {
        return players.stream()
                .filter(player -> player.color == currentPlayer)
                .findFirst()
                .orElseThrow();
    }

    private int currentPlayerIndex() {
        for (int i = 0; i < players.size(); i++) {
            if (players.get(i).color == currentPlayer) {
                return i;
            }
        }
        return 0;
    }

    private Optional<Token> tokenById(String tokenId) {
        return players.stream()
                .flatMap(player -> player.tokens.stream())
                .filter(token -> token.id.equals(tokenId))
                .findFirst();
    }

    private static List<Token> createTokens(PlayerColor color) {
        List<Position> yard = YARDS.get(color);
        List<Token> tokens = new ArrayList<>();

        for (int index = 0; index < TOKEN_COUNT; index++) {
            tokens.add(new Token(color.name().toLowerCase() + "-" + (index + 1), color, yard.get(index)));
        }

        return tokens;
    }

    private static String defaultName(PlayerColor color, PlayerType type) {
        if (type == PlayerType.COMPUTER) {
            return "Computer";
        }

        String lower = color.name().toLowerCase();
        return Character.toUpperCase(lower.charAt(0)) + lower.substring(1) + " Player";
    }

    private static int finalStep(PlayerColor color) {
        return COMMON_PATH_LENGTH + HOME_PATHS.get(color).size() - 1;
    }

    private static Position positionForStep(PlayerColor color, int step) {
        if (step < COMMON_PATH_LENGTH) {
            int index = (START_INDEX.get(color) + step) % COMMON_PATH_LENGTH;
            return BASE_PATH[index];
        }

        return HOME_PATHS.get(color).get(step - COMMON_PATH_LENGTH);
    }

    private static boolean isSafePosition(Position position) {
        for (int index : SAFE_INDICES) {
            if (BASE_PATH[index].equals(position)) {
                return true;
            }
        }

        return false;
    }
}
