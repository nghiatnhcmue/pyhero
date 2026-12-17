CHECKS = {}


def check(item_id, generate):
    def register(second_solution):
        CHECKS[item_id] = (generate, second_solution)
        return second_solution

    return register


def ints(rng, size, low, high):
    return [rng.randint(low, high) for _ in range(size)]
