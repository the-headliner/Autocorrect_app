def levenshtein_distance(s1, s2):
    """
    Calculate Levenshtein distance between two strings using dynamic programming.
    Returns the distance and the DP matrix for visualization.
    """
    m, n = len(s1), len(s2)
    
    # Create DP matrix
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    
    # Initialize base cases
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    
    # Fill the matrix
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(
                    dp[i-1][j],      # deletion
                    dp[i][j-1],      # insertion
                    dp[i-1][j-1]     # substitution
                )
    
    return dp[m][n], dp


def get_suggestions(word, dictionary, max_distance=2, top_k=5):
    """
    Get top K word suggestions based on Levenshtein distance.
    """
    word_lower = word.lower()
    suggestions = []
    
    for dict_word in dictionary:
        distance, _ = levenshtein_distance(word_lower, dict_word.lower())
        if distance <= max_distance:
            suggestions.append({
                'word': dict_word,
                'distance': distance
            })
    
    # Sort by distance, then alphabetically
    suggestions.sort(key=lambda x: (x['distance'], x['word']))
    
    return suggestions[:top_k]


def get_matrix_visualization(s1, s2):
    """
    Get the DP matrix for frontend visualization.
    """
    _, matrix = levenshtein_distance(s1, s2)
    return matrix